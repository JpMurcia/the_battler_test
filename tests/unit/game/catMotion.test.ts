import { describe, expect, it } from 'vitest'
import { getCatGesture } from '../../../src/game/cats/catGestures'
import { liven } from '../../../src/game/cats/catMotion'

const at = (walking: boolean, strike: number, reduced = false, t = 0.2) => liven(getCatGesture('thrust', t, walking, strike, reduced), t, walking, strike, reduced)

describe('specs/078 — animación viva', () => {
  it('se encoge al preparar el golpe y se estira al soltarlo, sin cambiar de volumen', () => {
    expect(at(false, -1).squashY).toBeLessThan(0.9)
    expect(at(false, 1).squashY).toBeGreaterThan(1.08)
    expect(at(false, 1).squashX * at(false, 1).squashY).toBeCloseTo(1)
  })

  it('rebota al andar', () => {
    expect(at(true, 0).rise).toBeGreaterThan(5)
  })

  it('con movimiento reducido no deforma ni añade nada', () => {
    expect(at(true, 1, true)).toEqual({ ...getCatGesture('thrust', 0.2, true, 1, true), squashX: 1, squashY: 1 })
  })
})
