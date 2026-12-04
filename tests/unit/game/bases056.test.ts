import { describe, expect, it } from 'vitest'
import { BASE_CANVAS, BASE_GEOMETRY, BASE_PIECES, baseArt } from '../../../src/game/bases/baseArt'
import {
  BASE_ANIMATION,
  createBaseTracker,
  getBaseHitPose,
  getCannonPose,
  getChargeFraction,
  getDamageStage,
  getSmokePuffs,
  observeBaseHp,
  observeCharge,
  resetBaseTracker,
} from '../../../src/game/bases/baseState'
import { LINE } from '../../../src/game/cats/catKit'

describe('arte de las bases (specs/056)', () => {
  it('cada pieza es SVG con el contorno de los gatos y sin degradados ni filtros (FR-001, SC-001)', () => {
    for (const role of ['ally', 'enemy'] as const) {
      const art = baseArt(role)
      for (const piece of BASE_PIECES) {
        expect(art[piece], `${role}.${piece}`).toContain(LINE)
        expect(art[piece]).not.toMatch(/Gradient|<filter|feGaussianBlur/)
      }
    }
  })

  it('aliada y enemiga tienen cuerpo distinto y el mismo tipo de cañón', () => {
    const ally = baseArt('ally')
    const enemy = baseArt('enemy')
    expect(ally.body).not.toBe(enemy.body)
    expect(ally.cannon).not.toBe(enemy.cannon)
    expect(ally.cracks1).toBe(enemy.cracks1)
  })

  it('la boca del cañón y la barra caben en el margen del lienzo', () => {
    expect(BASE_GEOMETRY.muzzle.x + BASE_GEOMETRY.chargeRadius).toBeLessThanOrEqual(BASE_CANVAS.width + 40)
    expect(BASE_GEOMETRY.hpBar.x + BASE_GEOMETRY.hpBar.width).toBeLessThanOrEqual(BASE_CANVAS.width)
  })
})

describe('estado de la base (specs/056)', () => {
  it('etapas de daño en 2/3 y 1/3 (FR-007)', () => {
    expect(getDamageStage(1)).toBe(0)
    expect(getDamageStage(0.67)).toBe(0)
    expect(getDamageStage(0.6)).toBe(1)
    expect(getDamageStage(0.34)).toBe(1)
    expect(getDamageStage(0.3)).toBe(2)
    expect(getDamageStage(0)).toBe(2)
  })

  it('carga del cañón de 0 a 1', () => {
    expect(getChargeFraction({ rechargeRemaining: 20, rechargeDurationSeconds: 20 })).toBe(0)
    expect(getChargeFraction({ rechargeRemaining: 5, rechargeDurationSeconds: 20 })).toBe(0.75)
    expect(getChargeFraction({ rechargeRemaining: -1, rechargeDurationSeconds: 20 })).toBe(1)
    expect(getChargeFraction({ rechargeRemaining: 3, rechargeDurationSeconds: 0 })).toBe(1)
  })

  it('un golpe hace temblar y destellar; la primera lectura no es un golpe', () => {
    const tracker = createBaseTracker()
    observeBaseHp(tracker, 100, 0)
    expect(getBaseHitPose(tracker, 0, false)).toEqual({ offsetX: 0, flash: false })
    observeBaseHp(tracker, 90, 1)
    expect(getBaseHitPose(tracker, 1.02, false).flash).toBe(true)
    expect(getBaseHitPose(tracker, 1.03, false).offsetX).not.toBe(0)
    expect(getBaseHitPose(tracker, 1.01 + BASE_ANIMATION.hitShakeSeconds, false)).toEqual({ offsetX: 0, flash: false })
  })

  it('no destella más de 3 veces por segundo (FR-006)', () => {
    const tracker = createBaseTracker()
    let hp = 1000
    let flashes = 0
    let wasFlashing = false
    observeBaseHp(tracker, hp, 0)
    for (let frame = 1; frame <= 60; frame++) {
      const clock = frame / 60
      hp -= 5
      observeBaseHp(tracker, hp, clock)
      const flashing = getBaseHitPose(tracker, clock, false).flash
      if (flashing && !wasFlashing) flashes++
      wasFlashing = flashing
    }
    expect(flashes).toBeLessThanOrEqual(3)
    expect(flashes).toBeGreaterThan(0)
  })

  it('con «reducir movimiento» no tiembla pero sigue destellando (FR-008)', () => {
    const tracker = createBaseTracker()
    observeBaseHp(tracker, 100, 0)
    observeBaseHp(tracker, 80, 1)
    expect(getBaseHitPose(tracker, 1.03, true)).toEqual({ offsetX: 0, flash: true })
  })

  it('disparar: retroceso y fogonazo de menos de 0,4 s (FR-004)', () => {
    const tracker = createBaseTracker()
    observeCharge(tracker, 0.5, 0)
    observeCharge(tracker, 1, 1)
    expect(getCannonPose(tracker, 1, false)).toEqual({ recoil: 0, flashAlpha: 0, flashScale: 1 })
    observeCharge(tracker, 0, 2)
    const firing = getCannonPose(tracker, 2.05, false)
    expect(firing.recoil).toBeGreaterThan(0)
    expect(firing.flashAlpha).toBeGreaterThan(0)
    expect(getCannonPose(tracker, 2.4, false).flashAlpha).toBe(0)
    expect(getCannonPose(tracker, 2.05, true).recoil).toBe(0)
  })

  it('el humo sube en bucle y queda quieto con «reducir movimiento»', () => {
    expect(getSmokePuffs(0, false)).toHaveLength(3)
    expect(getSmokePuffs(0.5, false)).not.toEqual(getSmokePuffs(0, false))
    expect(getSmokePuffs(0.5, true)).toEqual(getSmokePuffs(9, true))
    for (const puff of getSmokePuffs(1.3, false)) {
      expect(puff.y).toBeLessThanOrEqual(0)
      expect(puff.alpha).toBeGreaterThan(0)
    }
  })

  it('reiniciar deja la base como nueva', () => {
    const tracker = createBaseTracker()
    observeBaseHp(tracker, 100, 0)
    observeBaseHp(tracker, 50, 1)
    resetBaseTracker(tracker)
    expect(tracker).toEqual(createBaseTracker())
  })
})
