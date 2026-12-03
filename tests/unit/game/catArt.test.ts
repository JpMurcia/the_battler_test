import { describe, expect, it } from 'vitest'
import { CATS } from '../../../src/data/cats'
import { CAT_ART, composeCat } from '../../../src/game/cats/catArt'

const ALL = Object.keys(CAT_ART)
const CATS_050 = ['basic-cat', 'tank-cat', 'speed-cat', 'heavy-cat', 'solar-cat', 'armored-cat', 'frost-cat', 'weaken-cat', 'slow-cat', 'zombie-ward-cat', 'triple-strike-cat', 'lucky-cat']

function hsl(hex: string): { s: number; l: number } {
  const rgb = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(...rgb)
  const min = Math.min(...rgb)
  const l = (max + min) / 2
  return { l, s: max === min ? 0 : (max - min) / (l > 0.5 ? 2 - max - min : max + min) }
}

describe('Cobertura — specs/043', () => {
  it('FR-015: toda unidad del catálogo tiene arte por piezas', () => {
    expect(CATS.map((cat) => cat.id).filter((id) => !CAT_ART[id])).toEqual([])
  })
})

describe('Arte de los gatos — specs/050', () => {
  it('FR-001: hay un gato por cada una de las doce unidades', () => {
    expect(ALL).toEqual(expect.arrayContaining(CATS_050))
    for (const id of ALL) expect(CATS.some((cat) => cat.id === id), id).toBe(true)
  })

  it.each(ALL)('FR-002/003/005: %s respeta color, piezas y puntos de giro', (id) => {
    const art = CAT_ART[id]
    const { s, l } = hsl(art.fur)
    expect(s).toBeLessThan(0.69)
    expect(l).toBeLessThan(0.48)
    expect(art.parts.map((part) => part.id)).toEqual(['tail', 'back', 'legFar', 'armFar', 'legNear', 'body', 'head', 'item', 'armNear'])
    const head = art.parts.find((part) => part.id === 'head')!
    expect(new Set([head.svg, head.effort, head.blink]).size).toBe(3)
    expect(composeCat(art)).not.toMatch(/gradient|filter|NaN|undefined/i)
  })

  it('FR-003: los pelajes son distintos', () => {
    expect(new Set(Object.values(CAT_ART).map((art) => art.fur)).size).toBe(ALL.length)
  })

  it('los recortes de sombra no repiten identificador', () => {
    const ids = Object.values(CAT_ART).flatMap((art) => [...composeCat(art).matchAll(/clipPath id="([^"]+)"/g)].map((match) => match[1]))
    expect(new Set(ids).size).toBeGreaterThan(100)
    for (const art of Object.values(CAT_ART)) {
      const own = [...composeCat(art).matchAll(/clipPath id="([^"]+)"/g)].map((match) => match[1])
      expect(new Set(own).size).toBe(own.length)
    }
  })
})
