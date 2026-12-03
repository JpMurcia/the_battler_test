import { describe, expect, it } from 'vitest'
import { shouldAntialias } from '../../../src/game/graphics/antialias'

describe('Suavizado de la batalla — specs/043 FR-014', () => {
  it('solo con densidad baja y tarjeta gráfica', () => {
    expect(shouldAntialias(1, () => true)).toBe(true)
    expect(shouldAntialias(1, () => false)).toBe(false)
    expect(shouldAntialias(2, () => true)).toBe(false)
  })
})
