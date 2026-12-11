import { describe, expect, it } from 'vitest'
import { DEPTH_BAND, getDepthLift, getDepthZIndex, getUnitDepth, Z_EFFECTS, Z_UNITS } from '../../../src/game/graphics/depth'

describe('profundidad de dibujo (specs/083)', () => {
  it('es estable para la misma unidad y queda dentro de la franja', () => {
    for (let i = 0; i < 200; i += 1) {
      const depth = getUnitDepth(`unit-${i}`)
      expect(depth).toBe(getUnitDepth(`unit-${i}`))
      expect(depth).toBeGreaterThanOrEqual(0)
      expect(depth).toBeLessThanOrEqual(1)
    }
  })

  it('reparte unidades seguidas a alturas distintas', () => {
    const depths = Array.from({ length: 5 }, (_, i) => getUnitDepth(`unit-${i}`))
    expect(new Set(depths.map((d) => Math.round(d * 10))).size).toBeGreaterThan(2)
  })

  it('los de delante se dibujan encima y los efectos sobre todos', () => {
    expect(getDepthZIndex(0)).toBeGreaterThan(getDepthZIndex(1))
    expect(getDepthZIndex(1)).toBeGreaterThanOrEqual(Z_UNITS)
    expect(Z_EFFECTS).toBeGreaterThan(getDepthZIndex(0))
  })

  it('al fondo, el pie sube toda la franja', () => {
    expect(getDepthLift(0, 3)).toBe(0)
    expect(getDepthLift(1, 3)).toBe(DEPTH_BAND * 3)
  })
})
