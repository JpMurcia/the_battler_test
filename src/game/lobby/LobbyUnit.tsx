import { extend, useApplication, useTick } from '@pixi/react'
import { ColorMatrixFilter, Container, Graphics, Sprite } from 'pixi.js'
import { useCallback, useEffect, useMemo, useRef, type RefObject } from 'react'
import { CATS } from '../../data/cats'
import { resolveUnitDesign } from '../../data/unitDesigns'
import { getOrCreateUnitTexture, type UnitRole } from '../graphics/unitFactory'
import { prefersReducedMotion } from '../motionPreference'
import type { CatForm } from '../cats/catArt'
import { getStrike } from '../cats/catGestures'
import { CatRig } from '../cats/CatRig'
import { getSceneFit } from '../cats/catPortrait'
import { useCatForm } from '../cats/useCatForm'
import { useCatFrames } from '../cats/useCatFrames'
import { getBreathPose, getPokePose, getShowcasePose, type LobbyPose, type PoseRequest } from './poses'

extend({ Container, Graphics, Sprite })

/** Duración de un golpe en la escena, en segundos. */
const STRIKE_SECONDS = 0.6
/** Parte de la embestida y el giro que conserva un gato por piezas. */
const RIG_LUNGE = 0.35
/** Con movimiento reducido el ataque es una postura quieta. */
const STRIKE_HELD = 0.9

/** Dónde pisa la unidad y cuánto mide de alto, en píxeles de pantalla. */
export interface UnitPlacement {
  x: number
  y: number
  height: number
}

interface LobbyUnitProps {
  catId: string
  role: UnitRole
  /** Se llama en cada fotograma; `seconds` queda quieto con movimiento reducido. */
  place: (seconds: number, reduced: boolean) => UnitPlacement
  /** Cada incremento dispara el saludo. */
  pokeRef?: RefObject<number>
  flip?: boolean
  /** specs/050: da pasos mientras se desplaza (patrulla de la portada). */
  walking?: boolean
  /** specs/048: pose pedida desde la ficha. */
  poseRef?: RefObject<PoseRequest>
  /** Giro de tono de una variante cosmética, en grados. */
  hueShift?: number
  /** specs/043: forma que se enseña; sin ella, la del jugador. */
  form?: CatForm
}

/** Unidad decorativa de la escena: gato por piezas si lo tiene, si no su diseño por código. Todo por refs (Constitución § VI). */
export function LobbyUnit({ catId, role, place, pokeRef, flip = false, walking = false, poseRef, hueShift = 0, form }: LobbyUnitProps) {
  const { app } = useApplication()
  const containerRef = useRef<Container>(null)
  const rigHostRef = useRef<Container>(null)
  const rigRef = useRef<CatRig>(null)
  const strikeElapsedRef = useRef(Infinity)
  const clockRef = useRef(0)
  const seenPokeRef = useRef(pokeRef?.current ?? 0)
  const pokeElapsedRef = useRef(Infinity)
  const seenPoseRef = useRef(poseRef?.current?.count ?? 0)
  const poseElapsedRef = useRef(Infinity)
  const owned = useCatForm(catId, role === 'enemy')
  const frames = useCatFrames(catId, form ?? owned)
  const fit = useMemo(() => getSceneFit(catId, form ?? owned), [catId, form, owned])
  const attack = useMemo(() => {
    const cat = CATS.find((candidate) => candidate.id === catId)
    return { type: cat?.attackType, hits: cat?.hitsPerSequence }
  }, [catId])

  useEffect(() => {
    const host = rigHostRef.current
    if (!host || !frames) return
    const rig = new CatRig(catId, frames)
    host.addChild(rig.view)
    rigRef.current = rig
    return () => {
      rigRef.current = null
      rig.destroy()
    }
  }, [catId, frames])

  const designTexture = useMemo(() => {
    const design = resolveUnitDesign(catId)
    if (frames || !design || !app?.renderer) return null
    return getOrCreateUnitTexture(app.renderer, catId, design, role)
  }, [frames, catId, role, app])

  const filters = useMemo(() => {
    if (hueShift === 0) return undefined
    const filter = new ColorMatrixFilter()
    filter.hue(hueShift, false)
    return [filter]
  }, [hueShift])

  const drawShadow = useCallback((g: Graphics) => g.clear().ellipse(0, 0, 36, 7).fill({ color: 0x0a0c14, alpha: 0.35 }), [])

  useTick(({ deltaMS }) => {
    const container = containerRef.current
    if (!container || (!frames && !designTexture)) return
    const reduced = prefersReducedMotion()
    const seconds = deltaMS / 1000
    if (!reduced) clockRef.current += seconds

    if (pokeRef && pokeRef.current !== seenPokeRef.current) {
      seenPokeRef.current = pokeRef.current
      pokeElapsedRef.current = 0
      strikeElapsedRef.current = 0
    }
    const request = poseRef?.current
    if (request && request.count !== seenPoseRef.current) {
      seenPoseRef.current = request.count
      poseElapsedRef.current = 0
      // Cualquier otra pose interrumpe un ataque a medias.
      strikeElapsedRef.current = request.name === 'attack' ? 0 : Infinity
    }
    pokeElapsedRef.current += seconds
    poseElapsedRef.current += seconds

    strikeElapsedRef.current += seconds

    const { x, y, height } = place(clockRef.current, reduced)
    const breath = getBreathPose(clockRef.current, reduced)
    const poke: LobbyPose = getPokePose(pokeElapsedRef.current, reduced)
    const rig = rigRef.current
    if (rig) {
      const elapsed = strikeElapsedRef.current
      // Dos tercios del gesto preparan el golpe y el resto lo recupera.
      const strike = elapsed >= STRIKE_SECONDS ? 0 : reduced ? STRIKE_HELD : getStrike(elapsed < 0.36 ? 0.36 - elapsed : 1.2 - (elapsed - 0.36), 1.2, attack.type, attack.hits)
      rig.pose(clockRef.current, walking && !reduced, strike, reduced, attack.type)
    }
    container.x = x
    container.y = y
    container.scale.set(rig ? height * fit : height)
    const body = container.children[1]
    if (body) {
      const pose = getShowcasePose(request?.name ?? 'idle', poseElapsedRef.current, reduced)
      // El gato por piezas ya ataca con su objeto: embiste menos para no salirse del encuadre.
      const lunge = rig && request?.name === 'attack' ? RIG_LUNGE : 1
      body.x = pose.offsetX * lunge
      body.y = poke.offsetY + pose.offsetY
      body.rotation = pose.rotation * lunge
      body.alpha = pose.alpha
      body.scale.set(breath.scaleX * poke.scaleX * pose.scaleX, breath.scaleY * poke.scaleY * pose.scaleY)
    }
  })

  if (!frames && !designTexture) return null
  // Cuerpo normalizado a 1 de alto con los pies en el origen; `container.scale` lo lleva a píxeles.
  const unit = designTexture ? 1 / designTexture.height : 1
  const scale = { x: flip ? -unit : unit, y: unit }

  return (
    <pixiContainer ref={containerRef}>
      <pixiGraphics draw={drawShadow} scale={0.01} />
      <pixiContainer filters={filters}>
        {frames ? <pixiContainer ref={rigHostRef} scale={scale} /> : designTexture ? <pixiSprite texture={designTexture} anchor={{ x: 0.5, y: 1 }} scale={scale} /> : null}
      </pixiContainer>
    </pixiContainer>
  )
}
