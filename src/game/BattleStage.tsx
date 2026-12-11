import { Application, extend, useApplication, useTick } from '@pixi/react'
import { Container, Graphics } from 'pixi.js'
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { resolveLevel } from '../data/events'
import type { BattleUnit } from '../engine/types'
import { useGameStore } from '../state/useGameStore'
import { useMetaStore } from '../state/useMetaStore'
import { BaseTower } from './BaseTower'
import { getArtKey, getCatArt } from './cats/catArt'
import { shouldAntialias } from './graphics/antialias'
import { getPlayerForm } from './cats/useCatForm'
import { loadCatFrames } from './cats/catTextures'
import { DeathEchoSprite } from './DeathEchoSprite'
import { findNewlyActiveEnemyCatIds, type ActiveUnitSnapshot } from './enemyEncounters'
import { cameraTransform, defaultZoom, stepFollow } from './camera/camera'
import { cameraStore, resetCamera, setCamera } from './camera/cameraStore'
import { useCameraGestures } from './camera/useCameraGestures'
import { DEPTH_BAND, getUnitDepth } from './graphics/depth'
import { getBattleVisualScale, getLaneBottomReserve, getLaneScreenX, getLaneScreenY } from './graphics/layout'
import { prefersReducedMotion } from './motionPreference'
import { ImpactEffect } from './ImpactEffect'
import { getScenePalette, type ScenePalette } from './lobby/backdrops'
import { regionBackdrop } from '../screens/map/mapModel'
import { ThemedBackdrop } from '../screens/shared/ThemedBackdrop'
import { useTheme } from '../theme/useTheme'
import { UnitSprite } from './UnitSprite'

extend({ Container, Graphics })

/** specs/083: el fondo temático se mueve a esta fracción de la cámara (parallax). */
const SKY_PARALLAX = 0.3

/** Daño e impacto en dorado, distinto de los colores de equipo. */
const IMPACT_COLOR = 0xfacc15
/** Umbral mínimo de pérdida de hp para justificar un efecto de impacto — filtra ruido de punto flotante. */
const IMPACT_HP_EPSILON = 0.01

/**
 * specs/049: suelo del carril con la paleta del tema, sobre el fondo por capas que se ve a través del lienzo. Se redibuja
 * por ref solo si cambian el tamaño o el tema. La paleta llega por prop: el contexto de React no cruza `<Application>`.
 */
function LaneBackground({ palette }: { palette: ScenePalette }) {
  const { app } = useApplication()
  const ref = useRef<Graphics>(null)
  const drawnRef = useRef('')
  const drawnPaletteRef = useRef<ScenePalette>(null)

  useTick(() => {
    const g = ref.current
    // `app.screen` lanza si el renderer aún no existe (primer fotograma).
    if (!g || !app?.renderer) return
    const { width, height } = app.screen
    const key = `${width}x${height}x${getLaneBottomReserve()}`
    if (key === drawnRef.current && palette === drawnPaletteRef.current) return
    drawnRef.current = key
    drawnPaletteRef.current = palette
    const laneY = getLaneScreenY(height)
    // specs/083 (US5): la hierba cubre también la franja de profundidad, donde pisan las unidades de atrás.
    const band = DEPTH_BAND * getBattleVisualScale(width, height)
    g.clear()
    g.rect(0, laneY - band - 10, width, height - laneY + band + 10).fill(palette.near)
    g.rect(0, laneY - band - 10, width, band + 20).fill(palette.mid)
    g.rect(0, laneY + 10, width, 3).fill({ color: palette.line, alpha: palette.outline > 0 ? 1 : 0.35 })
    for (let i = 0; i < 7; i += 1) {
      const y = laneY + 10 + ((height - laneY - 10) * ((i * 3) % 7) + 12) / 7
      g.ellipse((width * (i + 0.5)) / 7, y + 8, 26, 5).fill({ color: palette.far, alpha: 0.5 })
    }
  })

  return <pixiGraphics ref={ref} draw={noDraw} />
}

const noDraw = () => {}

interface DeathEchoState {
  instanceId: string
  team: BattleUnit['team']
  catId: string
  x: number
  width: number
}

interface ImpactEffectState {
  id: string
  laneX: number
  damage: number
  depth?: number
}

function sameActiveUnits(a: ActiveUnitSnapshot[], b: ActiveUnitSnapshot[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i += 1) {
    if (a[i].instanceId !== b[i].instanceId) return false
  }
  return true
}

/**
 * specs/083 (US3): aplica la cámara al contenedor del mundo en cada fotograma, sin React. Sigue al gato propio más
 * adelantado (o a la base propia); tras un gesto espera 3 s. En pausa no se mueve. El fondo temático va al 30 %.
 */
function useBattleCamera(worldRef: RefObject<Container | null>, skyRef: RefObject<HTMLDivElement | null>) {
  const { app } = useApplication()
  const skyShiftRef = useRef(Number.NaN)
  useTick(({ deltaMS }) => {
    const world = worldRef.current
    if (!world || !app?.renderer) return
    const { width, height } = app.screen
    if (width <= 0 || height <= 0) return
    if (cameraStore.screenWidth <= 0) {
      resetCamera(useMetaStore.getState().settings.battleZoom ?? defaultZoom(height), width)
    } else if (cameraStore.screenWidth !== width) {
      // Cambio de tamaño u orientación: mismo punto relativo del campo.
      setCamera({ ...cameraStore.state, centerX: (cameraStore.state.centerX / cameraStore.screenWidth) * width })
    }
    cameraStore.screenWidth = width
    const laneY = getLaneScreenY(height)
    cameraStore.laneY = laneY

    const store = useGameStore.getState()
    if (!store.paused) {
      let front = 0
      for (const unit of store.units) if (unit.team === 'Player' && unit.x > front) front = unit.x
      const frontScreenX = getLaneScreenX(front, store.laneLength, width)
      setCamera(stepFollow(cameraStore.state, frontScreenX, width, deltaMS / 1000, performance.now(), prefersReducedMotion()))
    }
    const t = cameraTransform(cameraStore.state, width, laneY)
    world.position.set(t.x, t.y)
    world.scale.set(t.scale)

    const sky = skyRef.current
    const shift = Math.round((t.x + (width * (t.scale - 1)) / 2) * SKY_PARALLAX)
    if (sky && shift !== skyShiftRef.current) {
      skyShiftRef.current = shift
      sky.style.transform = `translateX(${shift}px)`
    }
  })
}

function BattleField({ palette, skyRef }: { palette: ScenePalette; skyRef: RefObject<HTMLDivElement | null> }) {
  const worldRef = useRef<Container>(null)
  useBattleCamera(worldRef, skyRef)
  // Solo mount/unmount de UnitSprite dispara re-render — nunca la posición/animación por frame
  // (specs/003-identidad-visual-animada/research.md Decisión 3, Constitución § VI).
  const activeRef = useRef<ActiveUnitSnapshot[]>([])
  const [activeUnits, setActiveUnits] = useState<ActiveUnitSnapshot[]>([])

  // Registro efímero de DeathEcho — nunca vive en useGameStore/SimState
  // (specs/003-identidad-visual-animada/data-model.md § DeathEcho).
  const deathEchoesRef = useRef<DeathEchoState[]>([])
  const [deathEchoes, setDeathEchoes] = useState<DeathEchoState[]>([])

  // Registro efímero de ImpactEffect — mismo patrón que DeathEcho, disparado por caída de hp
  // tick-a-tick (unidad o base), nunca por la limpieza de reset().
  const impactEffectsRef = useRef<ImpactEffectState[]>([])
  const [impactEffects, setImpactEffects] = useState<ImpactEffectState[]>([])
  const impactIdCounterRef = useRef(0)
  const lastElapsedRef = useRef(0)

  // Un DeathEchoSprite se retira a sí mismo al terminar su cuenta regresiva — solo entonces
  // cambia la composición del registro (mismo patrón mount/unmount que activeUnits).
  const expireDeathEcho = useCallback((instanceId: string) => {
    const next = deathEchoesRef.current.filter((echo) => echo.instanceId !== instanceId)
    deathEchoesRef.current = next
    setDeathEchoes(next)
  }, [])

  const expireImpactEffect = useCallback((id: string) => {
    const next = impactEffectsRef.current.filter((effect) => effect.id !== id)
    impactEffectsRef.current = next
    setImpactEffects(next)
  }, [])

  useTick(({ deltaTime }) => {
    const deltaSeconds = deltaTime / 60
    const store = useGameStore.getState()
    // specs/029-pulido-batalla-hud (US2): en pausa, la simulación no avanza — el resto del frame
    // (Pixi, animaciones idle) sigue renderizando con normalidad, solo se salta stepSimulation.
    if (store.paused) return
    const wasInProgress = store.status === 'InProgress'
    // Snapshot completo (con x/width) tomado antes del tick — es la única fuente de la última
    // posición conocida de una unidad que muere en este tick, porque tick() ya la elimina de `units`.
    // specs/049: al reiniciar, el reloj retrocede; las unidades de la partida anterior no cuentan como derrotadas.
    if (store.elapsedSeconds < lastElapsedRef.current) {
      activeRef.current = []
      deathEchoesRef.current = []
      impactEffectsRef.current = []
      setDeathEchoes([])
      setImpactEffects([])
      setActiveUnits([])
    }
    const previousUnits = activeRef.current
    // specs/021-reskin-cyber-modern: hp "antes" de este tick, por instanceId — para detectar impactos
    // sin depender de un evento explícito del motor (Constitución § VI: el motor no sabe de Pixi).
    const previousHpById = new Map(store.units.map((unit) => [unit.instanceId, unit.hp]))
    const previousPlayerBaseHp = store.playerBase.hp
    const previousEnemyBaseHp = store.enemyBase.hp

    // specs/029-pulido-batalla-hud (US2): escala el tiempo simulado, no el número de llamadas a
    // stepSimulation — mantiene el resultado determinista sin importar la velocidad elegida (FR-010).
    store.tick(deltaSeconds * store.speedMultiplier)

    const freshStore = useGameStore.getState()
    lastElapsedRef.current = freshStore.elapsedSeconds
    const nextActiveUnits = freshStore.units.map((unit) => ({
      instanceId: unit.instanceId,
      catId: unit.catId,
      team: unit.team,
      x: unit.x,
      width: unit.width,
    }))

    // specs/018-bibliotecas-consulta (US2/FR-004): reutiliza este mismo diff de unidades activas para registrar
    // cada catId enemigo nuevo — una vez por catId, nunca por instanceId repetido.
    const newlyActiveEnemyCatIds = findNewlyActiveEnemyCatIds(previousUnits, nextActiveUnits)
    if (newlyActiveEnemyCatIds.length > 0) {
      const recordEncounteredEnemy = useMetaStore.getState().recordEncounteredEnemy
      for (const catId of newlyActiveEnemyCatIds) recordEncounteredEnemy(catId)
    }

    // Solo se generan ecos/impactos por muerte o daño tick-a-tick mientras la batalla está en curso
    // — nunca por la limpieza de reset() (data-model.md § DeathEcho, validation rules).
    if (wasInProgress && freshStore.status === 'InProgress') {
      const stillActiveIds = new Set(nextActiveUnits.map((unit) => unit.instanceId))
      const newlyDead = previousUnits.filter((unit) => !stillActiveIds.has(unit.instanceId))
      // specs/033-misiones-catnip-challenges (US2/FR-002): reutiliza el mismo diff que ya calcula death echoes.
      const enemyDeaths = newlyDead.filter((unit) => unit.team === 'Enemy').length
      if (enemyDeaths > 0) useMetaStore.getState().recordMissionProgress('enemiesDefeated', enemyDeaths)
      if (newlyDead.length > 0) {
        const newEchoes: DeathEchoState[] = newlyDead.map((deadUnit) => ({
          instanceId: deadUnit.instanceId,
          team: deadUnit.team,
          catId: deadUnit.catId,
          x: deadUnit.x,
          width: deadUnit.width,
        }))
        deathEchoesRef.current = [...deathEchoesRef.current, ...newEchoes]
        setDeathEchoes(deathEchoesRef.current)
      }

      // specs/021-reskin-cyber-modern: chispas/onda de choque/daño flotante — una unidad viva que
      // perdió hp este tick, o una base que perdió hp este tick.
      const newImpacts: ImpactEffectState[] = []
      for (const unit of freshStore.units) {
        const previousHp = previousHpById.get(unit.instanceId)
        if (previousHp !== undefined && previousHp - unit.hp > IMPACT_HP_EPSILON) {
          newImpacts.push({ id: `impact-${impactIdCounterRef.current++}`, laneX: unit.x, damage: previousHp - unit.hp, depth: getUnitDepth(unit.instanceId) })
        }
      }
      if (previousPlayerBaseHp - freshStore.playerBase.hp > IMPACT_HP_EPSILON) {
        newImpacts.push({ id: `impact-${impactIdCounterRef.current++}`, laneX: 0, damage: previousPlayerBaseHp - freshStore.playerBase.hp })
      }
      if (previousEnemyBaseHp - freshStore.enemyBase.hp > IMPACT_HP_EPSILON) {
        newImpacts.push({
          id: `impact-${impactIdCounterRef.current++}`,
          laneX: freshStore.laneLength,
          damage: previousEnemyBaseHp - freshStore.enemyBase.hp,
        })
      }
      if (newImpacts.length > 0) {
        impactEffectsRef.current = [...impactEffectsRef.current, ...newImpacts]
        setImpactEffects(impactEffectsRef.current)
      }
    } else if (freshStore.status !== 'InProgress') {
      if (deathEchoesRef.current.length > 0) {
        deathEchoesRef.current = []
        setDeathEchoes([])
      }
      if (impactEffectsRef.current.length > 0) {
        impactEffectsRef.current = []
        setImpactEffects([])
      }
    }

    if (!sameActiveUnits(activeRef.current, nextActiveUnits)) {
      activeRef.current = nextActiveUnits
      setActiveUnits(nextActiveUnits)
    }
  })

  return (
    // specs/083: todo lo que vive en el campo va en el mundo que mueve la cámara; ordenado por capas y profundidad.
    <pixiContainer ref={worldRef} sortableChildren>
      <LaneBackground palette={palette} />
      <BaseTower role="ally" />
      <BaseTower role="enemy" />
      {activeUnits.map((unit) => (
        <UnitSprite key={unit.instanceId} instanceId={unit.instanceId} catId={unit.catId} team={unit.team} />
      ))}
      {deathEchoes.map((echo) => (
        <DeathEchoSprite
          key={echo.instanceId}
          instanceId={echo.instanceId}
          catId={echo.catId}
          team={echo.team}
          x={echo.x}
          onExpire={expireDeathEcho}
        />
      ))}
      {impactEffects.map((effect) => (
        <ImpactEffect
          key={effect.id}
          id={effect.id}
          laneX={effect.laneX}
          damage={effect.damage}
          color={IMPACT_COLOR}
          depth={effect.depth}
          onExpire={expireImpactEffect}
        />
      ))}
    </pixiContainer>
  )
}

export function BattleStage() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { theme } = useTheme()
  const palette = useMemo(() => getScenePalette(theme), [theme])
  const levelId = useGameStore((state) => state.levelId)
  const [antialias] = useState(() => shouldAntialias())
  const skyRef = useRef<HTMLDivElement>(null)
  useCameraGestures(containerRef)
  // specs/083: cada batalla empieza con la cámara recolocada (zoom guardado o el de por defecto, siguiendo el frente).
  useEffect(() => {
    cameraStore.screenWidth = 0
  }, [levelId])

  // specs/050: piezas listas antes del primer despliegue, para no enseñar el diseño de respaldo.
  useEffect(() => {
    const enemies = levelId ? (resolveLevel(levelId)?.enemyWave.map((spawn) => spawn.catId) ?? []) : []
    const team = useMetaStore.getState().activeTeamCatIds.map((id) => getArtKey(id, getPlayerForm(id)))
    for (const key of new Set([...team, ...enemies])) {
      if (getCatArt(key)) loadCatFrames(key).catch(() => {})
    }
  }, [levelId])

  return (
    <div className="battle-stage">
      <div ref={skyRef} className="battle-stage__sky">
        <ThemedBackdrop id={regionBackdrop(levelId ? resolveLevel(levelId)?.region : undefined)} />
      </div>
      <div ref={containerRef} className="battle-stage__canvas">
        {/* specs/045: render a la densidad real de la pantalla (antes resolución 1: borroso en pantallas HiDPI). */}
        <Application resizeTo={containerRef} backgroundAlpha={0} resolution={globalThis.devicePixelRatio || 1} autoDensity antialias={antialias}>
          <BattleField palette={palette} skyRef={skyRef} />
        </Application>
      </div>
    </div>
  )
}
