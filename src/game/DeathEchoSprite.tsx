import { extend, useApplication, useTick } from '@pixi/react'
import { Container, Sprite } from 'pixi.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CATS } from '../data/cats'
import { resolveUnitDesign } from '../data/unitDesigns'
import type { BattleUnit } from '../engine/types'
import { CatRig } from './cats/CatRig'
import { getPlayerForm } from './cats/useCatForm'
import { useCatFrames } from './cats/useCatFrames'
import { getVisualProfile } from './animation'
import { EVENT_ANIMATION, getDeathPose } from './eventAnimations'
import { getDepthLift, getDepthZIndex, getUnitDepth } from './graphics/depth'
import { getBattleVisualScale, getLaneScreenX, getLaneScreenY } from './graphics/layout'
import { getOrCreateUnitTexture } from './graphics/unitFactory'
import { prefersReducedMotion } from './motionPreference'
import { useGameStore } from '../state/useGameStore'

extend({ Container, Sprite })

/**
 * specs/042-unidades-mundo-cartoon (US4/FR-010, research.md Decisión 6): tinte multiplicativo que apaga el dibujo
 * cartoon del eco sin redibujarlo ni generar otra textura — misma forma, tonos apagados, sin brillo.
 */
export const ECHO_TINT = 0x8a8f99

interface DeathEchoSpriteProps {
  instanceId: string
  catId: string
  team: BattleUnit['team']
  x: number
  onExpire: (instanceId: string) => void
}

/**
 * Señal visual efímera de derrota — cuerpo congelado en su última posición conocida que sale
 * despedido hacia su propia base, gira y se desvanece (specs/044-animaciones-de-evento US2/FR-003,
 * que sustituye al encogimiento de specs/003). Con «reducir movimiento» solo se desvanece. El pivote
 * está en el centro de los pies para que el giro no desplace el punto de partida (research.md Decisión 7). Vive fuera de useGameStore/SimState por completo
 * (specs/003-identidad-visual-animada/data-model.md § DeathEcho); se retira a sí mismo del
 * registro de BattleField llamando a onExpire al llegar a remainingSeconds === 0.
 *
 * specs/050: con arte por piezas, el cuerpo es el mismo gato en reposo, apagado con `ECHO_TINT`.
 *
 * specs/042-unidades-mundo-cartoon (US4/FR-010): en cualquier otro caso el cuerpo es la misma textura
 * cartoon cacheada de la unidad viva (mismo diseño, misma clave de caché), apagada con `ECHO_TINT` — nunca el
 * cuerpo "cyber" retirado. El eco no lleva anillo de equipo.
 */
export function DeathEchoSprite({ instanceId, catId, team, x, onExpire }: DeathEchoSpriteProps) {
  const { app } = useApplication()
  const containerRef = useRef<Container>(null)
  const elapsedRef = useRef(0)

  const cat = useMemo(() => CATS.find((candidate) => candidate.id === catId), [catId])
  const profile = useMemo(() => (cat ? getVisualProfile(cat) : null), [cat])
  const [form] = useState(() => (team === 'Player' ? getPlayerForm(catId) : 'Base'))
  const frames = useCatFrames(catId, form)
  const rigHostRef = useRef<Container>(null)
  const design = useMemo(() => resolveUnitDesign(catId), [catId])

  // specs/021-reskin-cyber-modern: `x` llega en coordenadas del carril de simulación (misma
  // convención que UnitSprite) — un DeathEcho no se mueve, así que el mapeo a pantalla se calcula
  // una sola vez al montar (su vida útil es de 0.35s, un resize en esa ventana es irrelevante).
  // El getter `app.screen` hace `this.renderer.screen` internamente — hay que comprobar
  // `app?.renderer` (no `app?.screen`, que ya invoca el getter y puede lanzar) por si este eco
  // llegase a montar en el mismo commit inicial que <Application> (ver LaneBackground). En la
  // práctica solo se crea desde dentro de un useTick ya en marcha, pero el guard cuesta una línea.
  const screenX = useMemo(
    () => (app?.renderer ? getLaneScreenX(x, useGameStore.getState().laneLength, app.screen.width) : 0),
    [x, app],
  )
  // specs/045: misma escala visual que la unidad viva (el eco dura 0,35 s; un resize en ese intervalo es irrelevante).
  const visualScale = useMemo(() => (app?.renderer ? getBattleVisualScale(app.screen.width, app.screen.height) : 1), [app])
  // specs/083 (US5): el eco cae a la misma altura de la franja que pisaba la unidad.
  const depth = useMemo(() => getUnitDepth(instanceId), [instanceId])
  const screenY = useMemo(
    () => (app?.renderer ? getLaneScreenY(app.screen.height) - getDepthLift(depth, visualScale) : 0),
    [app, depth, visualScale],
  )

  useEffect(() => {
    const host = rigHostRef.current
    if (!host || !frames) return
    const rig = new CatRig(catId, frames)
    host.addChild(rig.view)
    return () => rig.destroy()
  }, [catId, frames])

  // specs/042: misma textura (y misma clave de caché) que la unidad viva — un eco no genera ninguna textura nueva.
  const designTexture = useMemo(() => {
    if (frames || !design || !app?.renderer) return null
    return getOrCreateUnitTexture(app.renderer, catId, design, team === 'Player' ? 'ally' : 'enemy')
  }, [frames, design, app, catId, team])

  useTick((ticker) => {
    // specs/049 (FR-019): en pausa el tiempo no corre, pero la escena sigue ajustándose al tamaño.
    const deltaMS = useGameStore.getState().paused ? 0 : ticker.deltaMS
    const container = containerRef.current
    if (!container || !profile) return

    elapsedRef.current += deltaMS / 1000
    if (elapsedRef.current >= EVENT_ANIMATION.deathSeconds) {
      onExpire(instanceId)
      return
    }

    const pose = getDeathPose(elapsedRef.current, team, prefersReducedMotion())
    container.x = screenX + ((profile.bodyWidth / 2) + pose.offsetX) * visualScale
    container.y = screenY + pose.offsetY * visualScale
    container.rotation = pose.rotation
    container.alpha = pose.alpha
  })

  if (!profile) return null

  return (
    <pixiContainer
      ref={containerRef}
      zIndex={getDepthZIndex(depth)}
      x={screenX + (profile.bodyWidth / 2) * visualScale}
      y={screenY}
      scale={visualScale}
      pivot={{ x: profile.bodyWidth / 2, y: profile.bodyHeight }}
    >
      {frames ? (
        <pixiContainer
          ref={rigHostRef}
          x={profile.bodyWidth / 2}
          y={profile.bodyHeight}
          scale={{ x: team === 'Enemy' ? -profile.bodyHeight : profile.bodyHeight, y: profile.bodyHeight }}
          tint={ECHO_TINT}
        />
      ) : designTexture ? (
        <pixiSprite
          texture={designTexture}
          width={profile.bodyWidth}
          height={profile.bodyHeight}
          anchor={{ x: team === 'Enemy' ? 1 : 0, y: 0 }}
          scale={{ x: team === 'Enemy' ? -1 : 1, y: 1 }}
          tint={ECHO_TINT}
        />
      ) : null}
    </pixiContainer>
  )
}
