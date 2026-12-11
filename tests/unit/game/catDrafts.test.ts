import { describe, expect, it } from 'vitest'
import { CATS } from '../../../src/data/cats'
import { isEnemyOnly } from '../../../src/data/unitRoster'
import { CAT_ART, composeCat } from '../../../src/game/cats/catArt'
import { CAT_ATTACK } from '../../../src/game/cats/catGestures'
import { buildCat } from '../../../src/game/cats/catKit'
import { ALLY_CATS } from '../../../src/game/cats/catsAllies'
import { ENEMIES as CHAPTER_ENEMIES } from '../../../src/game/cats/enemies'
import { EARLY_ENEMIES } from '../../../src/game/cats/enemiesEarly'
import { SEA_ENEMIES } from '../../../src/game/cats/enemiesSea'
import { buildEnemy } from '../../../src/game/cats/enemyKit'
import { getEnemyGesture } from '../../../src/game/cats/enemyGestures'
import { buildCatForm, CAT_FORMS } from '../../../src/game/cats/catForms'
import { CHAPTER1_CATS } from '../../../src/game/cats/catsChapter1'

const NEW_CATS = [...CHAPTER1_CATS, ...ALLY_CATS]

function hsl(hex: string): { s: number; l: number } {
  const rgb = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(...rgb)
  const min = Math.min(...rgb)
  const l = (max + min) / 2
  return { l, s: max === min ? 0 : (max - min) / (l > 0.5 ? 2 - max - min : max + min) }
}

describe('Arte de las tandas 1 y 2 — specs/043', () => {
  it('hay 15 aliados del Capítulo 1 y 19 del resto', () => {
    expect(CHAPTER1_CATS).toHaveLength(15)
    expect(ALLY_CATS).toHaveLength(19)
    for (const { id } of NEW_CATS) expect(CATS.some((cat) => cat.id === id), id).toBe(true)
  })

  it.each(NEW_CATS.map((cat) => [cat.id, cat] as const))('FR-002: %s respeta los límites y tiene gesto de ataque', (id, spec) => {
    const { s, l } = hsl(spec.fur)
    expect(s).toBeLessThan(0.69)
    expect(l).toBeLessThan(0.48)
    expect(CAT_ATTACK[id]).toBeDefined()
    expect(composeCat(buildCat(spec))).not.toMatch(/gradient|filter|NaN|undefined/i)
  })

  it('FR-002: ningún color principal se repite', () => {
    const others = Object.values(CAT_ART).filter((art) => !NEW_CATS.some((cat) => cat.id === art.id))
    const furs = [...others.map((art) => art.fur), ...NEW_CATS.map((cat) => cat.fur)]
    expect(new Set(furs).size).toBe(furs.length)
  })
})

/** specs/075 añade los del Archipiélago y los de evento. */
const ENEMIES = [...CHAPTER_ENEMIES, ...SEA_ENEMIES, ...EARLY_ENEMIES]

describe('Enemigos de la tanda 3 — specs/043', () => {
  it('FR-004: son los 35 enemigos del catálogo, con los cinco cuerpos', () => {
    const catalog = CATS.filter((cat) => isEnemyOnly(cat.id)).map((cat) => cat.id)
    expect(ENEMIES.map((enemy) => enemy.id).sort()).toEqual(catalog.sort())
    expect(new Set(ENEMIES.map((enemy) => enemy.body)).size).toBe(5)
  })

  it.each(ENEMIES.map((enemy) => [enemy.id, enemy] as const))('FR-002: %s respeta los límites y tiene ataque', (id, spec) => {
    const { s, l } = hsl(spec.fur)
    expect(s).toBeLessThan(0.69)
    expect(l).toBeLessThan(0.48)
    if (spec.body === 'biped') expect(CAT_ATTACK[id]).toBeDefined()
    for (const face of ['neutral', 'effort', 'blink'] as const) expect(composeCat(buildEnemy(spec), face)).not.toMatch(/gradient|filter|NaN|undefined/i)
  })

  it('FR-002: ningún color principal se repite con los aliados', () => {
    const allies = Object.values(CAT_ART).filter((art) => !ENEMIES.some((enemy) => enemy.id === art.id))
    const furs = [...allies.map((art) => art.fur), ...ENEMIES.map((enemy) => enemy.fur)]
    expect(new Set(furs).size).toBe(furs.length)
  })

  it.each(['quad', 'crawl', 'float', 'wing'] as const)('FR-006/FR-009: %s avanza al golpear y queda quieto con movimiento reducido', (body) => {
    expect(getEnemyGesture(body, 1, false, 1, false).dash).toBeGreaterThan(getEnemyGesture(body, 1, false, 0, false).dash + 20)
    expect(getEnemyGesture(body, 1, false, -1, false).dash).toBeLessThan(0)
    expect(getEnemyGesture(body, 1.3, true, 0, true)).toEqual(getEnemyGesture(body, 2.9, true, 0, true))
    expect(getEnemyGesture(body, 1.3, true, 0, false)).not.toEqual(getEnemyGesture(body, 2.9, true, 0, false))
  })
})

describe('Formas de la tanda 4 — specs/043', () => {
  const specs = NEW_CATS.filter((spec) => CAT_FORMS[spec.id])

  it('FR-010: son las unidades del catálogo con evoluciones', () => {
    expect(Object.keys(CAT_FORMS).sort()).toEqual(CATS.filter((cat) => cat.evolutions?.second && cat.evolutions.true).map((cat) => cat.id).sort())
    expect(specs).toHaveLength(15)
  })

  it.each(specs.map((spec) => [spec.id, spec] as const))('FR-010: %s enseña tres dibujos con el mismo pelaje', (_id, spec) => {
    const forms = [buildCat(spec), buildCatForm(spec, 'Second'), buildCatForm(spec, 'True')]
    // Los identificadores de recorte cambian en cada montaje: no cuentan como diferencia.
    expect(new Set(forms.map((art) => composeCat(art).replace(/cat-clip-\d+/g, ''))).size).toBe(3)
    for (const art of forms) {
      expect(art.fur).toBe(spec.fur)
      expect(composeCat(art)).not.toMatch(/gradient|filter|NaN|undefined/i)
    }
  })
})
