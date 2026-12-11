import { extend, useApplication, useTick } from '@pixi/react'
import { Container, Graphics, Sprite } from 'pixi.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { resolveUnitDesign } from '../data/unitDesigns'
import type { BattleUnit } from '../engine/types'
import { getStrike } from './cats/catGestures'
import { CatRig } from './cats/CatRig'
import { getPlayerForm } from './cats/useCatForm'
import { useCatFrames } from './cats/useCatFrames'
import { getOrCreateUnitTexture } from './graphics/unitFactory'
import { getHpFraction } from './graphics/baseTower'
import { getDepthLift, getDepthZIndex, getUnitDepth } from './graphics/depth'
import { getBattleVisualScale, getLaneScreenX, getLaneScreenY } from './graphics/layout'
import { computeTeamRingGeometry, drawTeamRing } from './graphics/teamRing'
import { drawUnitHpBar } from './graphics/unitHpBar'
import { useGameStore } from '../state/useGameStore'
import { getAnimationPose, getAnimationState, getVisualProfile } from './animation'
import { createUnitEventState, getUnitEventPose, updateUnitEvents } from './eventAnimations'
import { getHitFlashFilter } from './graphics/hitFlash'
import { prefersReducedMotion } from './motionPreference'

extend({ Container, Graphics, Sprite })

/** specs/029-pulido-batalla-hud (US3). Mismo umbral que BaseTower.tsx — evita redibujar por ruido de punto flotante. */
const HP_BAR_REDRAW_THRESHOLD = 0.004

/** specs/042 (research.md Decisión 5): una unidad sin sprite ni diseño se avisa una sola vez, nunca se tapa con un cuerpo genérico. */
const reportedMissingDesigns = new Set<string>()

interface UnitSpriteProps {
  instanceId: string
  catId: string
  team: BattleUnit['team']
}

/**
 * Representación visual animada de una BattleUnit — el cuerpo se dibuja una sola vez (por
 * catId/team, que nunca cambian tras el spawn); la posición y la animación de idle/ataque se
 * aplican por transform en cada frame vía un useTick propio que lee la unidad fresca directo de
 * useGameStore, sin pasar por props/re-render de React (specs/003-identidad-visual-animada/research.md
 * Decisión 2/3). Cierra la excepción a Constitución § III declarada en specs/002-motor-de-combate/plan.md.
 *
 * specs/050: si la unidad tiene arte por piezas, el cuerpo es un `CatRig` que se mueve en el mismo `useTick`.
 *
 * specs/042-unidades-mundo-cartoon: sin sprite cargado (no tiene, aún carga o falló) el cuerpo es la
 * textura cartoon de su diseño (`resolveUnitDesign`); el cuerpo "cyber" genérico ya no existe (FR-002).
 * Bajo los pies, un anillo de equipo estático hermano del cuerpo: sigue a la unidad en x pero no hereda
 * su rebote, aplastamiento ni giro (US2/FR-008, research.md Decisión 4).
 *
 * specs/044-animaciones-de-evento: Aparición, Golpeado y Retroceso se deducen en este mismo `useTick` comparando la
 * unidad con el fotograma anterior (`updateUnitEvents`) y se componen con el reposo/ataque (`getUnitEventPose`). El
 * destello asigna un filtro compartido al cuerpo solo cuando cambia; el anillo solo sigue el deslizamiento y la aparición.
 */
export function UnitSprite({ instanceId, catId, team }: UnitSpriteProps) {
  // specs/083 (US5): profundidad estable por unidad y orden de dibujo (los de delante tapan a los de detrás).
  const depth = useMemo(() => getUnitDepth(instanceId), [instanceId])
  const zIndex = getDepthZIndex(depth)
  const { app } = useApplication()
  const containerRef = useRef<Container>(null)
  const ringRef = useRef<Graphics>(null)
  const rigHostRef = useRef<Container>(null)
  const rigRef = useRef<CatRig>(null)
  // Offset aleatorio por instancia para que el bob de idle de varias unidades no quede sincronizado.
  const clockRef = useRef(Math.random() * 10)
  // specs/044: rastreador de eventos (estado efímero de render, nunca en el store) y cuerpo que recibe el destello.
  const eventsRef = useRef(createUnitEventState())
  const bodySpriteRef = useRef<Sprite>(null)
  const flashingRef = useRef(false)

  // specs/010-evolucion-de-gatos (FR-009): el perfil visual se deriva de los stats efectivos
  // del BattleUnit ya desplegado (maxHp/damage ya incluyen el multiplicador de evolución
  // aplicado una sola vez en deployUnit), no de un lookup estático de Cat por catId. Estos
  // campos no cambian tras el spawn, así que se calculan una sola vez, igual que antes.
  const profile = useMemo(() => {
    const unit = useGameStore.getState().units.find((candidate) => candidate.instanceId === instanceId)
    if (!unit) return null
    return getVisualProfile({
      width: unit.width,
      hp: unit.maxHp,
      speed: unit.speed,
      damage: unit.damage,
      attackIntervalSeconds: unit.attackIntervalSeconds,
    })
  }, [instanceId])

  // La forma se fija al desplegar, como las estadísticas.
  const [form] = useState(() => (team === 'Player' ? getPlayerForm(catId) : 'Base'))
  const frames = useCatFrames(catId, form)

  // specs/042 (research.md Decisión 1): un único resolvedor para catálogo semilla, Capítulo 1 y el registro
  // de las 28 unidades que antes no tenían diseño (incluidos los respaldos de las 12 con sprite).
  const proceduralDesign = useMemo(() => resolveUnitDesign(catId), [catId])

  const proceduralTexture = useMemo(() => {
    if (frames || !proceduralDesign || !app?.renderer) return null
    return getOrCreateUnitTexture(app.renderer, catId, proceduralDesign, team === 'Player' ? 'ally' : 'enemy')
  }, [frames, proceduralDesign, app, catId, team])

  useEffect(() => {
    if (proceduralDesign || reportedMissingDesigns.has(catId)) return
    reportedMissingDesigns.add(catId)
    console.error(`[specs/042] La unidad "${catId}" no tiene diseño: se dibuja sin cuerpo (revisa src/data/unitDesigns.ts).`)
  }, [proceduralDesign, catId])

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

  // specs/029-pulido-batalla-hud (US3): barra de HP redibujada imperativamente, solo cuando la
  // fracción cambia más allá de HP_BAR_REDRAW_THRESHOLD (mismo patrón que BaseTower.tsx).
  const hpBarRef = useRef<Graphics>(null)
  const lastDrawnHpFractionRef = useRef(-1)

  // La barra de HP se dibuja imperativamente por ref en el useTick de abajo (solo cuando cambia la
  // fracción) — este `draw` inicial solo deja el Graphics listo para recibir esas llamadas.
  const drawHpBarPlaceholder = useCallback((g: Graphics) => g.clear(), [])

  // specs/042 (US2): geometría fija del anillo, dibujada una sola vez — por fotograma solo cambia su posición.
  const drawRing = useCallback(
    (g: Graphics) => {
      if (!profile) return
      drawTeamRing(g, computeTeamRingGeometry(profile.bodyWidth), team)
    },
    [profile, team],
  )

  useTick((ticker) => {
    // specs/049 (FR-019): en pausa el tiempo no corre, pero la escena sigue ajustándose al tamaño.
    const deltaMS = useGameStore.getState().paused ? 0 : ticker.deltaMS
    const container = containerRef.current
    if (!profile || !container) return

    const store = useGameStore.getState()
    const unit = store.units.find((candidate) => candidate.instanceId === instanceId)
    if (!unit) return

    clockRef.current += deltaMS / 1000

    const animationState = getAnimationState(unit.state)
    const basePose = getAnimationPose(animationState, profile, clockRef.current, unit.attackCooldownRemaining)

    // specs/021-reskin-cyber-modern: unit.x vive en coordenadas del carril de simulación
    // (src/engine/simulation.ts, típicamente [0, laneLength]) — se mapea a píxeles de pantalla
    // recién aquí, en la capa de render, nunca en el motor (Constitución § IV/VI).
    const laneX = getLaneScreenX(unit.x, store.laneLength, app.screen.width)
    // specs/045: escala visual de la batalla (solo render; el cuerpo sigue midiendo bodyWidth×bodyHeight en mundo).
    const visualScale = getBattleVisualScale(app.screen.width, app.screen.height)
    // specs/083 (US5): cada unidad pisa a su altura de la franja del carril; solo dibujo.
    const laneY = getLaneScreenY(app.screen.height) - getDepthLift(depth, visualScale)

    // specs/044: eventos deducidos de la unidad fresca y compuestos con el reposo/ataque.
    const reduced = prefersReducedMotion()
    const events = eventsRef.current
    updateUnitEvents(
      events,
      { x: unit.x, screenX: laneX, hp: unit.hp, shield: unit.shieldRemainingHp ?? 0, team: unit.team },
      deltaMS / 1000,
      reduced,
    )
    const pose = getUnitEventPose(events, basePose, unit.team, reduced)

    // offsetX ya viene en píxeles de pantalla reales (el retroceso se mide contra screenX), así que no se escala;
    // offsetY (rebote, saltos) es un desplazamiento del dibujo y crece con él.
    container.x = laneX + pose.offsetX
    container.y = laneY + pose.offsetY * visualScale
    container.scale.set(pose.scaleX * visualScale, pose.scaleY * visualScale)
    container.rotation = pose.rotation
    container.alpha = pose.alpha

    // specs/042 (US2/FR-008): el anillo queda en el suelo — sin rebote, aplastamiento, sacudida ni giro. specs/044:
    // acompaña el deslizamiento del retroceso y surge con la aparición.
    if (ringRef.current) {
      ringRef.current.x = laneX + pose.ringOffsetX
      ringRef.current.y = laneY
      ringRef.current.scale.set(visualScale)
      ringRef.current.alpha = pose.ringAlpha
    }

    // specs/044 (US1): el filtro compartido solo se asigna o se quita al empezar o terminar el destello.
    const body = rigHostRef.current ?? bodySpriteRef.current
    if (body && pose.flash !== flashingRef.current) {
      flashingRef.current = pose.flash
      body.filters = pose.flash ? [getHitFlashFilter()] : null
    }

    // specs/050: un gato congelado conserva su postura.
    const rig = rigRef.current
    if (rig && !store.paused && (unit.freezeRemainingSeconds ?? 0) <= 0) {
      const strike = animationState === 'Attacking' ? getStrike(unit.attackCooldownRemaining, unit.attackIntervalSeconds, unit.attackType, unit.hitsPerSequence) : 0
      rig.pose(clockRef.current, animationState === 'Idle', strike, reduced, unit.attackType)
    }

    // specs/029-pulido-batalla-hud (US3): HP individual, redibujado solo cuando cambia perceptiblemente.
    if (hpBarRef.current) {
      const fraction = getHpFraction(unit.hp, unit.maxHp)
      if (Math.abs(fraction - lastDrawnHpFractionRef.current) > HP_BAR_REDRAW_THRESHOLD) {
        lastDrawnHpFractionRef.current = fraction
        drawUnitHpBar(hpBarRef.current, profile, team, fraction)
      }
    }
  })

  if (!profile) return null

  return (
    <>
      <pixiGraphics ref={ringRef} draw={drawRing} zIndex={zIndex - 1} />
      <pixiContainer ref={containerRef} pivot={{ x: 0, y: profile.bodyHeight }} zIndex={zIndex}>
        {frames ? (
          // Escala uniforme con los pies al centro del cuerpo; el enemigo se dibuja en espejo.
          <pixiContainer
            ref={rigHostRef}
            x={profile.bodyWidth / 2}
            y={profile.bodyHeight}
            scale={{ x: team === 'Enemy' ? -profile.bodyHeight : profile.bodyHeight, y: profile.bodyHeight }}
          />
        ) : proceduralTexture ? (
          // specs/022 (US2) / specs/042: textura cartoon cacheada del diseño — misma convención de anchor/scale
          // que el sprite real, sin animación de frames propia (el bob/squash del useTick de arriba sigue aplicando).
          <pixiSprite
            ref={bodySpriteRef}
            texture={proceduralTexture}
            width={profile.bodyWidth}
            height={profile.bodyHeight}
            anchor={{ x: team === 'Enemy' ? 1 : 0, y: 0 }}
            scale={{ x: team === 'Enemy' ? -1 : 1, y: 1 }}
          />
        ) : null}
        <pixiGraphics ref={hpBarRef} draw={drawHpBarPlaceholder} />
      </pixiContainer>
    </>
  )
}
