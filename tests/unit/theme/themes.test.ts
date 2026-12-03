import { describe, expect, it } from 'vitest'
import { applyTheme, themeVariables } from '../../../src/theme/applyTheme'
import { contrastRatio, over, parseColor, type Rgba } from '../../../src/theme/contrast'
import { DEFAULT_THEME, resolveTheme, THEMES } from '../../../src/theme/presets'

const hexes = (value: string) => [...value.matchAll(/#[0-9a-f]{6}/gi)].map((m) => parseColor(m[0]))

describe('contrast', () => {
  it('blanco sobre negro es 21:1 y el orden no importa', () => {
    expect(contrastRatio(parseColor('#ffffff'), parseColor('#000000'))).toBeCloseTo(21)
    expect(contrastRatio(parseColor('#000000'), parseColor('#ffffff'))).toBeCloseTo(21)
  })
  it('compone translúcidos y rechaza formatos desconocidos', () => {
    expect(over(parseColor('rgba(255, 255, 255, 0.5)'), parseColor('#000000')).r).toBeCloseTo(127.5)
    expect(() => parseColor('red')).toThrow()
  })
})

describe('resolveTheme', () => {
  it('resuelve ids válidos y cae al predeterminado si falta o es desconocido (FR-007)', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['citadel-gold', 'sky-anime', 'comic-battle'])
    for (const theme of THEMES) expect(resolveTheme(theme.id)).toBe(theme)
    expect(resolveTheme()).toBe(DEFAULT_THEME)
    expect(resolveTheme('roto')).toBe(DEFAULT_THEME)
  })
})

describe.each(THEMES.map((t) => [t.name, t] as const))('%s', (_name, theme) => {
  const t = theme.tokens
  const canvas = parseColor(t.bgCanvas)
  const glass = over(parseColor(t.surfaceGlass), canvas)
  const surfaces: Record<string, Rgba> = {
    canvas,
    glass,
    elevated: parseColor(t.surfaceElevated),
    tintOnGlass: over(parseColor(t.tint), glass),
    tintOnCanvas: over(parseColor(t.tint), canvas),
    sheet: over(parseColor(t.surfaceGlass), over(parseColor(t.scrim), canvas)),
    tintOnSheet: over(parseColor(t.tint), over(parseColor(t.surfaceGlass), over(parseColor(t.scrim), canvas))),
    glassOnGlass: over(parseColor(t.surfaceGlass), glass),
  }
  hexes(t.backdrop).forEach((color, i) => {
    surfaces[`backdrop${i}`] = color
    surfaces[`tintOnBackdrop${i}`] = over(parseColor(t.tint), color)
  })
  const accents = [t.accentInfo, t.accentWarm, t.accentSpecial, t.accentGold, t.accentDanger, t.accentSuccess, t.accentPink, ...Object.values(theme.rarity)]
  const texts = [t.textPrimary, t.textSecondary, t.textFaint, ...accents]

  it.each(texts)('texto %s ≥ 4,5:1 sobre todas las superficies (FR-008)', (text) => {
    const low = Object.entries(surfaces)
      .map(([name, s]) => `${name} ${contrastRatio(parseColor(text), s).toFixed(2)}`)
      .filter((line) => Number(line.split(' ')[1]) < 4.5)
    expect(low).toEqual([])
  })

  it('texto sobre acento y sobre el CTA ≥ 4,5:1', () => {
    for (const accent of accents) expect(contrastRatio(parseColor(t.textOnAccent), parseColor(accent)), accent).toBeGreaterThanOrEqual(4.5)
    for (const stop of hexes(t.ctaGrad)) expect(contrastRatio(parseColor(t.ctaText), stop)).toBeGreaterThanOrEqual(4.5)
  })

  it('borde de control ≥ 3:1', () => {
    for (const [name, s] of Object.entries(surfaces)) expect(contrastRatio(parseColor(t.borderAccent), s), name).toBeGreaterThanOrEqual(3)
  })

  it('sin Orbitron ni negro puro (FR-004)', () => {
    expect(JSON.stringify(theme)).not.toMatch(/orbitron|#000000|#020308/i)
  })
})

describe('applyTheme', () => {
  it('escribe todas las variables, data-theme y color-scheme, y el siguiente tema no deja restos', () => {
    const root = document.createElement('div')
    for (const theme of THEMES) {
      applyTheme(theme, root)
      expect(root.dataset.theme).toBe(theme.id)
      expect(root.style.colorScheme).toBe(theme.colorScheme)
      for (const [name, value] of Object.entries(themeVariables(theme))) expect(root.style.getPropertyValue(name), name).toBe(value)
    }
    expect(new Set(THEMES.map((t) => Object.keys(themeVariables(t)).sort().join())).size).toBe(1)
  })
})
