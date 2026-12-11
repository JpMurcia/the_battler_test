import { afterEach, describe, expect, it, vi } from 'vitest'
import themeCss from '../../../src/theme.css?raw'
import { applyComfort, getTextScale } from '../../../src/comfort/applyComfort'
import { COMFORT_DEFAULTS, resolveComfort } from '../../../src/comfort/comfort'
import { prefersReducedMotion, resetMotionPreferenceCache } from '../../../src/game/motionPreference'

describe('specs/082 — comodidad', () => {
  afterEach(() => {
    resetMotionPreferenceCache()
    applyComfort(undefined)
  })

  it('ajustes antiguos sin campos de comodidad toman los valores por defecto (FR-011)', () => {
    expect(resolveComfort({})).toEqual(COMFORT_DEFAULTS)
    expect(resolveComfort(undefined)).toEqual({ textScale: 1, reduceMotion: false, haptics: true, battleSpeed: 1 })
    expect(resolveComfort({ textScale: 1.7 as never, battleSpeed: 3 as never }).textScale).toBe(1)
  })

  it('ningún token de texto baja de 12 px y todos siguen la escala (FR-001, FR-002)', () => {
    const tokens = [...themeCss.matchAll(/--bc-text-(\w+):\s*([^;]+);/g)].filter(([, name]) => !['dim', 'faint', 'scale'].includes(name))
    expect(tokens.length).toBe(7)
    for (const [, name, value] of tokens) {
      const px = Number(/calc\((\d+)px \* var\(--bc-text-scale\)\)/.exec(value)?.[1])
      expect(px, name).toBeGreaterThanOrEqual(12)
    }
  })

  it('aplica la escala de texto y el movimiento reducido en la raíz', () => {
    const root = document.createElement('div')
    applyComfort({ textScale: 1.3, reduceMotion: true }, root)
    expect(root.style.getPropertyValue('--bc-text-scale')).toBe('1.3')
    expect(root.dataset.reduceMotion).toBe('')
    expect(getTextScale()).toBe(1.3)
    expect(prefersReducedMotion()).toBe(true)

    applyComfort({ textScale: 1, reduceMotion: false }, root)
    expect(root.dataset.reduceMotion).toBeUndefined()
    expect(getTextScale()).toBe(1)
  })

  it('el interruptor se suma a la preferencia del sistema (FR-003)', () => {
    const original = window.matchMedia
    window.matchMedia = vi.fn(() => ({ matches: true }) as MediaQueryList) as unknown as typeof window.matchMedia
    resetMotionPreferenceCache()
    applyComfort({ reduceMotion: false })
    expect(prefersReducedMotion()).toBe(true)
    window.matchMedia = original
  })
})
