import { describe, expect, it } from 'vitest'
import { NEWS_ENTRIES } from '../../../src/data/news'
import { localizeContent } from '../../../src/i18n/content'

describe('NEWS_ENTRIES', () => {
  it('no está vacío', () => {
    expect(NEWS_ENTRIES.length).toBeGreaterThan(0)
  })

  it('cada entrada tiene id/title/date/body no vacíos', () => {
    for (const entry of NEWS_ENTRIES) {
      expect(entry.id).toBeTruthy()
      expect(entry.title).toBeTruthy()
      expect(entry.date).toBeTruthy()
      expect(entry.body).toBeTruthy()
    }
  })

  it('todos los id son únicos', () => {
    const ids = NEWS_ENTRIES.map((entry) => entry.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('ordenar por date descendente reproduce un orden estable sin empates', () => {
    const dates = NEWS_ENTRIES.map((entry) => entry.date)
    expect(new Set(dates).size).toBe(dates.length)

    const sorted = [...NEWS_ENTRIES].sort((a, b) => (a.date < b.date ? 1 : -1))
    for (let i = 0; i < sorted.length - 1; i += 1) {
      expect(sorted[i].date > sorted[i + 1].date).toBe(true)
    }
  })
})

describe('specs/058 — noticias al día', () => {
  it('ya no anuncia el reskin neón y la más reciente es de diciembre', () => {
    expect(NEWS_ENTRIES.some((entry) => entry.id === 'news-reskin-cyber-modern')).toBe(false)
    const newest = [...NEWS_ENTRIES].sort((a, b) => (a.date < b.date ? 1 : -1))[0]
    expect(newest.date >= '2026-12-01').toBe(true)
  })

  it('todo título (salvo nombres propios) y todo texto tiene inglés, chino y francés', () => {
    // Nombres de marca: los traduce `useBrand().fill`, no el catálogo de contenido.
    const PROPER = new Set(['Cat Combos', 'Cápsula de Gatos'])
    for (const entry of NEWS_ENTRIES) {
      for (const locale of ['en', 'zh', 'fr'] as const) {
        expect(localizeContent(entry.body, locale), `${entry.id} ${locale}`).not.toBe(entry.body)
        if (!PROPER.has(entry.title)) expect(localizeContent(entry.title, locale), `${entry.id} ${locale}`).not.toBe(entry.title)
      }
    }
  })
})
