import { extend, useApplication, useTick } from '@pixi/react'
import { Container, Graphics, Sprite } from 'pixi.js'
import { useCallback, useEffect, useRef, useState, type Ref } from 'react'
import { BASE_CANVAS, BASE_GEOMETRY, type BaseRole } from './bases/baseArt'
import {
  createBaseTracker,
  getBaseHitPose,
  getCannonPose,
  getChargeFraction,
  getDamageStage,
  getSmokePuffs,
  observeBaseHp,
  observeCharge,
  resetBaseTracker,
} from './bases/baseState'
import { BASE_TEXTURE_ORIGIN, BASE_TEXTURE_SCALE, getBaseTextures, loadBaseTextures, type BaseTextures } from './bases/baseTextures'
import {
  BASE_CANVAS_TO_WORLD,
  CHARGE_STEPS,
  drawBaseHpBar,
  drawCannonCharge,
  drawMuzzleFlash,
  drawShieldDome,
  drawSmokePuff,
  getHpFraction,
} from './graphics/baseTower'
import { getHitFlashFilter } from './graphics/hitFlash'
import { Z_BASE } from './graphics/depth'
import { getBaseVisualScale, getLaneScreenX, getLaneScreenY } from './graphics/layout'
import { prefersReducedMotion } from './motionPreference'
import { useGameStore } from '../state/useGameStore'

extend({ Container, Graphics, Sprite })

/** Fracción de cambio de HP mínima para justificar un redraw de la barra — evita redibujar por ruido de punto flotante. */
const HP_BAR_REDRAW_THRESHOLD = 0.004
const SMOKE_PUFFS = 3
const MUZZLE_FLASH_OFFSET = 40

interface BaseTowerProps {
  role: BaseRole
}

/**
 * specs/056-torres-de-batalla. Base cartoon (atalaya felina o guarida) en un extremo del carril: piezas SVG rasterizadas
 * (`bases/`) más las partes de información y efecto en `Graphics`. Lo anima todo por refs en su `useTick` leyendo
 * `useGameStore.getState()`: el componente solo se renderiza al montar y al llegar las texturas (Constitución § VI).
 * Todo el contenido está en unidades del lienzo de la base (230×350); el contenedor exterior lo pasa a mundo y pantalla.
 */
export function BaseTower({ role }: BaseTowerProps) {
  const { app } = useApplication()
  const [textures, setTextures] = useState<BaseTextures | null>(() => getBaseTextures(role))

  useEffect(() => {
    if (textures) return
    let alive = true
    loadBaseTextures(role).then(
      (loaded) => alive && setTextures(loaded),
      (error: unknown) => console.warn('[specs/056] la base se queda sin textura', error),
    )
    return () => {
      alive = false
    }
  }, [role, textures])

  const outerRef = useRef<Container>(null)
  const worldRef = useRef<Container>(null)
  const cracks1Ref = useRef<Sprite>(null)
  const cracks2Ref = useRef<Sprite>(null)
  const cannonRef = useRef<Container>(null)
  const chargeRef = useRef<Graphics>(null)
  const muzzleFlashRef = useRef<Graphics>(null)
  const smokeRef = useRef<Container>(null)
  const puffRefs = useRef<(Graphics | null)[]>([])
  const shieldRef = useRef<Graphics>(null)
  const hpBarRef = useRef<Graphics>(null)

  const trackerRef = useRef(createBaseTracker())
  const clockRef = useRef(0)
  const lastElapsedRef = useRef(0)
  const lastFractionRef = useRef(-1)
  const lastChargeStepRef = useRef(-1)
  const flashingRef = useRef(false)

  const mirrored = role === 'enemy'
  const restX = mirrored ? BASE_CANVAS.width : 0

  const drawShield = useCallback((g: Graphics) => drawShieldDome(g), [])
  const drawFlash = useCallback((g: Graphics) => drawMuzzleFlash(g), [])
  const drawPuff = useCallback((g: Graphics) => drawSmokePuff(g), [])
  // Barra y anillo se dibujan por ref en useTick cuando cambian; el `draw` inicial solo deja el Graphics listo.
  const drawEmpty = useCallback((g: Graphics) => g.clear(), [])

  useTick((ticker) => {
    const outer = outerRef.current
    const world = worldRef.current
    if (!outer || !world) return
    const store = useGameStore.getState()

    // specs/049 (FR-019): en pausa el tiempo no corre, pero la escena sigue ajustándose al tamaño.
    if (!store.paused) clockRef.current += ticker.deltaMS / 1000
    const clock = clockRef.current
    const tracker = trackerRef.current
    // Reiniciar la etapa hace retroceder el reloj de batalla: la base vuelve a estar intacta.
    if (store.elapsedSeconds < lastElapsedRef.current) resetBaseTracker(tracker)
    lastElapsedRef.current = store.elapsedSeconds

    const laneLength = store.laneLength
    outer.x = getLaneScreenX(mirrored ? laneLength : 0, laneLength, app.screen.width)
    outer.y = getLaneScreenY(app.screen.height)
    // specs/045: la base crece en proporción a las unidades (pivote en el centro de su suelo).
    outer.scale.set(getBaseVisualScale(app.screen.width, app.screen.height) * BASE_CANVAS_TO_WORLD)

    const reduced = prefersReducedMotion()
    const base = mirrored ? store.enemyBase : store.playerBase
    const fraction = getHpFraction(base.hp, base.maxHp)
    observeBaseHp(tracker, base.hp, clock)

    // Golpe: temblor del dibujo (no de la barra) y destello con tope de 3 por segundo (FR-006, FR-008).
    const hit = getBaseHitPose(tracker, clock, reduced)
    world.x = restX + hit.offsetX
    if (hit.flash !== flashingRef.current) {
      flashingRef.current = hit.flash
      world.filters = hit.flash ? [getHitFlashFilter()] : []
    }

    // Grietas y humo según la vida (FR-007).
    const stage = getDamageStage(fraction)
    if (cracks1Ref.current) cracks1Ref.current.visible = stage >= 1
    if (cracks2Ref.current) cracks2Ref.current.visible = stage >= 2
    if (smokeRef.current) {
      smokeRef.current.visible = stage >= 2
      if (stage >= 2) {
        getSmokePuffs(clock, reduced).forEach((puff, i) => {
          const g = puffRefs.current[i]
          if (!g) return
          g.position.set(puff.x, puff.y)
          g.scale.set(puff.radius / 10)
          g.alpha = puff.alpha
        })
      }
    }

    // Cañón aliado: carga, retroceso y fogonazo (FR-004). El enemigo es decorativo (FR-005).
    if (!mirrored) {
      const charge = getChargeFraction(store.specialCannon)
      observeCharge(tracker, charge, clock)
      const step = charge >= 1 ? CHARGE_STEPS + 1 : Math.floor(charge * CHARGE_STEPS)
      if (chargeRef.current && step !== lastChargeStepRef.current) {
        lastChargeStepRef.current = step
        drawCannonCharge(chargeRef.current, charge >= 1 ? 1 : step / CHARGE_STEPS)
      }
      const pose = getCannonPose(tracker, clock, reduced)
      if (cannonRef.current) cannonRef.current.x = -pose.recoil
      const flash = muzzleFlashRef.current
      if (flash) {
        flash.visible = pose.flashAlpha > 0
        flash.alpha = pose.flashAlpha
        flash.scale.set(pose.flashScale)
      }
    }

    if (hpBarRef.current && Math.abs(fraction - lastFractionRef.current) > HP_BAR_REDRAW_THRESHOLD) {
      lastFractionRef.current = fraction
      drawBaseHpBar(hpBarRef.current, role, fraction)
    }

    // specs/020 (FR-008) y specs/056 (FR-010): cúpula sobre la base enemiga mientras el jefe vinculado siga vivo.
    if (shieldRef.current) {
      const active = mirrored && store.bossBarrierActive
      shieldRef.current.visible = active
      if (active) shieldRef.current.alpha = reduced ? 0.85 : 0.7 + Math.sin(clock * 3) * 0.2
    }
  })

  const piece = (texture: BaseTextures[keyof BaseTextures], ref?: Ref<Sprite>, visible = true) => (
    <pixiSprite ref={ref} texture={texture} x={BASE_TEXTURE_ORIGIN.x} y={BASE_TEXTURE_ORIGIN.y} scale={1 / BASE_TEXTURE_SCALE} visible={visible} />
  )

  return (
    <pixiContainer ref={outerRef} pivot={{ x: BASE_CANVAS.width / 2, y: BASE_CANVAS.height }} zIndex={Z_BASE}>
      <pixiContainer ref={worldRef} x={restX} scale={{ x: mirrored ? -1 : 1, y: 1 }}>
        {textures && piece(textures.body)}
        {textures && piece(textures.cracks1, cracks1Ref, false)}
        {textures && piece(textures.cracks2, cracks2Ref, false)}
        <pixiContainer ref={cannonRef}>
          {textures && piece(textures.cannon)}
          {!mirrored && <pixiGraphics ref={chargeRef} draw={drawEmpty} />}
          {!mirrored && (
            <pixiGraphics
              ref={muzzleFlashRef}
              draw={drawFlash}
              x={BASE_GEOMETRY.muzzle.x + MUZZLE_FLASH_OFFSET}
              y={BASE_GEOMETRY.muzzle.y}
              visible={false}
            />
          )}
        </pixiContainer>
        <pixiContainer ref={smokeRef} x={BASE_GEOMETRY.smoke.x} y={BASE_GEOMETRY.smoke.y} visible={false}>
          {Array.from({ length: SMOKE_PUFFS }, (_, i) => (
            <pixiGraphics
              key={i}
              ref={(g: Graphics | null) => {
                puffRefs.current[i] = g
              }}
              draw={drawPuff}
            />
          ))}
        </pixiContainer>
        {mirrored && <pixiGraphics ref={shieldRef} draw={drawShield} visible={false} />}
      </pixiContainer>
      <pixiGraphics ref={hpBarRef} draw={drawEmpty} />
    </pixiContainer>
  )
}
