import { Application, useApplication, useTick } from '@pixi/react'
import type { Graphics } from 'pixi.js'
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import type { ThemePreset } from '../../theme/types'
import type { UnitRole } from '../graphics/unitFactory'
import { prefersReducedMotion } from '../motionPreference'
import { getScenePalette, type BackdropId, type ScenePalette } from './backdrops'
import { LobbyBackdrop } from './LobbyBackdrop'
import { LobbyUnit, type UnitPlacement } from './LobbyUnit'
import { getDriftPointer, getParallaxOffset, getPatrolX, type Pointer, type PoseRequest } from './poses'

const MAX_RESOLUTION = 2
const FORMS = ['Base', 'Second', 'True'] as const
/** Fracción de la altura de la pantalla donde pisan los personajes si no hay zona de referencia. */
const GROUND_FRACTION = 0.9

export type LobbyScene =
  | { kind: 'hero'; heroCatId: string | undefined }
  | { kind: 'diorama'; castCatIds: string[] }
  | { kind: 'patrol'; castCatIds: string[] }
  /** specs/048: ficha de personaje. `form` 0–2 decide el aura. */
  | { kind: 'showcase'; catId: string; role: UnitRole; form: number; hueShift: number }

export interface LobbyStageProps {
  scene: LobbyScene
  backdropId: BackdropId
  theme: ThemePreset
  /** Panel abierto: la escena no dibuja (SC-005). La pestaña oculta se detecta aquí. */
  paused: boolean
  /** Zona DOM que ocupan los personajes. */
  zoneRef: RefObject<HTMLElement | null>
  pokeRef?: RefObject<number>
  poseRef?: RefObject<PoseRequest>
}

/** Para el ticker con `paused` o la pestaña oculta. La aplicación se destruye al desmontar (entrar en batalla). */
function TickerGate({ paused }: { paused: boolean }) {
  const { app } = useApplication()
  useEffect(() => {
    const apply = () => {
      if (!app?.ticker) return
      if (paused || document.hidden) app.stop()
      else app.start()
    }
    apply()
    document.addEventListener('visibilitychange', apply)
    return () => document.removeEventListener('visibilitychange', apply)
  }, [app, paused])
  return null
}

interface Zone {
  x: number
  bottom: number
  width: number
  height: number
}

function SceneUnits({ scene, pokeRef, poseRef, pointerRef, zoneRef, theme }: Pick<LobbyStageProps, 'scene' | 'pokeRef' | 'poseRef' | 'zoneRef' | 'theme'> & { pointerRef: RefObject<Pointer> }) {
  const { app } = useApplication()
  const palette = useMemo(() => getScenePalette(theme), [theme])
  const form = scene.kind === 'showcase' ? scene.form : 2
  const measuredRef = useRef<Zone | null>(null)

  // La zona se mide solo cuando cambia de tamaño, nunca por fotograma.
  useEffect(() => {
    const zone = zoneRef.current
    if (!zone) return
    const measure = () => {
      const rect = zone.getBoundingClientRect()
      measuredRef.current = { x: rect.left + rect.width / 2, bottom: rect.bottom, width: rect.width, height: rect.height }
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(zone)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [zoneRef])

  const zoneNow = useCallback((): Zone => {
    const { width, height } = app.screen
    return measuredRef.current ?? { x: width / 2, bottom: height * GROUND_FRACTION, width, height }
  }, [app])

  const placeHero = useCallback(
    (_seconds: number, reduced: boolean): UnitPlacement => {
      const zone = zoneNow()
      const offset = getParallaxOffset(pointerRef.current, 1, reduced)
      const height = Math.min(zone.height * 0.74, zone.width * 0.7, 420) * (0.88 + form * 0.06)
      return { x: zone.x + offset.x, y: groundOf(zone) + offset.y, height }
    },
    [zoneNow, pointerRef, form],
  )

  if (scene.kind === 'showcase') {
    return (
      <>
        <Pedestal palette={palette} zoneNow={zoneNow} pointerRef={pointerRef} />
        {scene.form > 0 && <FormAura palette={palette} form={scene.form} zoneNow={zoneNow} pointerRef={pointerRef} />}
        <LobbyUnit key={`${scene.catId}-${scene.role}`} catId={scene.catId} role={scene.role} place={placeHero} poseRef={poseRef} hueShift={scene.hueShift} form={FORMS[scene.form]} flip={scene.role === 'enemy'} />
      </>
    )
  }
  if (scene.kind === 'hero') {
    if (!scene.heroCatId) return null
    return (
      <>
        <Pedestal palette={palette} zoneNow={zoneNow} pointerRef={pointerRef} />
        <LobbyUnit key={scene.heroCatId} catId={scene.heroCatId} role="ally" place={placeHero} pokeRef={pokeRef} />
      </>
    )
  }
  return (
    <>
      {scene.kind === 'diorama' && <Pedestal palette={palette} zoneNow={zoneNow} pointerRef={pointerRef} wide />}
      {scene.castCatIds.map((catId, index) => (
        <CastUnit key={catId} catId={catId} index={index} count={scene.castCatIds.length} kind={scene.kind} zoneNow={zoneNow} pointerRef={pointerRef} />
      ))}
    </>
  )
}

interface PedestalProps {
  palette: ScenePalette
  zoneNow: () => Zone
  pointerRef: RefObject<Pointer>
  wide?: boolean
}

/** Tarima bajo el héroe o el diorama: une a los personajes con el fondo en cualquier proporción de pantalla. */
function Pedestal({ palette, zoneNow, pointerRef, wide = false }: PedestalProps) {
  const ref = useRef<Graphics>(null)
  const draw = useCallback(
    (g: Graphics) => {
      const outline = { color: palette.line, width: palette.outline, join: 'round' as const }
      g.clear().ellipse(0, 12, 100, 17).fill(palette.mid)
      if (palette.outline > 0) g.stroke(outline)
      g.ellipse(0, 0, 100, 17).fill(palette.near)
      g.stroke(palette.outline > 0 ? outline : { color: palette.glow, width: 1.5, alpha: 0.8 })
    },
    [palette],
  )
  useTick(() => {
    const g = ref.current
    if (!g) return
    const zone = zoneNow()
    const offset = getParallaxOffset(pointerRef.current, 1, prefersReducedMotion())
    const half = wide ? Math.min(zone.width * 0.48, 330) : Math.min(zone.height * 0.42, zone.width * 0.42, 240)
    g.x = zone.x + offset.x
    g.y = groundOf(zone) + offset.y - 2
    g.scale.set(half / 100, Math.min(half / 100, (zone.height * 0.11) / 17))
  })
  return <pixiGraphics ref={ref} draw={draw} />
}

/** Anillo de luz de las formas Segunda y Verdadera, a falta de ilustración propia por forma. */
function FormAura({ palette, form, zoneNow, pointerRef }: Omit<PedestalProps, 'wide'> & { form: number }) {
  const ref = useRef<Graphics>(null)
  const clockRef = useRef(0)
  const draw = useCallback(
    (g: Graphics) => {
      g.clear()
      if (form > 1) {
        for (let i = 0; i < 12; i += 1) {
          const a = (i / 12) * Math.PI * 2
          g.poly([Math.cos(a - 0.06) * 60, Math.sin(a - 0.06) * 60, Math.cos(a) * 100, Math.sin(a) * 100, Math.cos(a + 0.06) * 60, Math.sin(a + 0.06) * 60]).fill({ color: palette.glow, alpha: 0.55 })
        }
      }
      g.circle(0, 0, 62).fill({ color: palette.glow, alpha: 0.16 }).circle(0, 0, 62).stroke({ color: palette.glow, width: 3, alpha: 0.8 })
    },
    [palette, form],
  )
  useTick(({ deltaMS }) => {
    const g = ref.current
    if (!g) return
    const reduced = prefersReducedMotion()
    if (!reduced) clockRef.current += deltaMS / 1000
    const zone = zoneNow()
    const offset = getParallaxOffset(pointerRef.current, 1, reduced)
    const size = Math.min(zone.height * 0.74, zone.width * 0.7, 420)
    g.x = zone.x + offset.x
    g.y = groundOf(zone) + offset.y - size * 0.48
    g.rotation = clockRef.current * 0.12
    g.scale.set((size * 0.62) / 100)
  })
  return <pixiGraphics ref={ref} draw={draw} />
}

const groundOf = (zone: Zone) => zone.bottom - zone.height * 0.16

interface CastUnitProps {
  catId: string
  index: number
  count: number
  kind: 'diorama' | 'patrol'
  zoneNow: () => Zone
  pointerRef: RefObject<Pointer>
}

function CastUnit({ catId, index, count, kind, zoneNow, pointerRef }: CastUnitProps) {
  const place = useCallback(
    (seconds: number, reduced: boolean): UnitPlacement => {
      const zone = zoneNow()
      const offset = getParallaxOffset(pointerRef.current, 1, reduced)
      const base = groundOf(zone) + offset.y
      if (kind === 'patrol') {
        const margin = 80
        const x = getPatrolX(seconds, index, count, reduced) * (zone.width + margin * 2) - margin
        return { x: zone.x - zone.width / 2 + x + offset.x, y: base - (index % 2) * 8, height: Math.min(zone.height * 0.55, 150) }
      }
      const spread = index - (count - 1) / 2
      const middle = index === Math.floor(count / 2)
      return {
        x: zone.x + spread * Math.min(zone.width * 0.3, 210) + offset.x,
        y: base - (middle ? 0 : zone.height * 0.04),
        height: Math.min(zone.height * 0.6, zone.width * 0.4, 300) * (middle ? 1 : 0.72),
      }
    },
    [kind, index, count, zoneNow, pointerRef],
  )
  return <LobbyUnit catId={catId} role={kind === 'diorama' ? 'enemy' : 'ally'} place={place} flip={kind === 'diorama' && index >= count / 2} walking={kind === 'patrol'} />
}

/** Puntero real si hay ratón; si no, deriva. Vive en un componente hijo para leer el reloj del ticker. */
function PointerDrift({ pointerRef, hasMouseRef }: { pointerRef: RefObject<Pointer>; hasMouseRef: RefObject<boolean> }) {
  const clockRef = useRef(0)
  const targetRef = useRef<Pointer>({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      hasMouseRef.current = true
      targetRef.current = { x: (event.clientX / window.innerWidth) * 2 - 1, y: (event.clientY / window.innerHeight) * 2 - 1 }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [hasMouseRef])

  useTick(({ deltaMS }) => {
    if (prefersReducedMotion()) return
    clockRef.current += deltaMS / 1000
    const target = hasMouseRef.current ? targetRef.current : getDriftPointer(clockRef.current)
    const ease = Math.min(1, deltaMS / 180)
    pointerRef.current.x += (target.x - pointerRef.current.x) * ease
    pointerRef.current.y += (target.y - pointerRef.current.y) * ease
  })
  return null
}

/** specs/047. Escena decorativa de la portada y el lobby: sin interacción propia, oculta a lectores de pantalla. */
export default function LobbyStage({ scene, backdropId, theme, paused, zoneRef, pokeRef, poseRef }: LobbyStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef<Pointer>({ x: 0, y: 0 })
  const hasMouseRef = useRef(false)
  // Antes de iniciar no hay renderer: las texturas por código no se podrían generar.
  const [ready, setReady] = useState(false)
  const handleInit = useCallback(() => setReady(true), [])

  return (
    <div ref={containerRef} className="lobby-stage__canvas">
      <Application resizeTo={containerRef} backgroundAlpha={0} resolution={Math.min(globalThis.devicePixelRatio || 1, MAX_RESOLUTION)} autoDensity antialias onInit={handleInit}>
        {ready && (
          <>
        <PointerDrift pointerRef={pointerRef} hasMouseRef={hasMouseRef} />
        <LobbyBackdrop backdropId={backdropId} theme={theme} pointerRef={pointerRef} />
        <SceneUnits scene={scene} pokeRef={pokeRef} poseRef={poseRef} pointerRef={pointerRef} zoneRef={zoneRef} theme={theme} />
        <TickerGate paused={paused} />
          </>
        )}
      </Application>
    </div>
  )
}
