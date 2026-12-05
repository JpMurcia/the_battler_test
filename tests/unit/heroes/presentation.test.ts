import { describe, expect, it } from 'vitest'
import { CATS } from '../../../src/data/cats'
import { countNewScenes, getPresentation, isSceneOpen, scenesOpenedAt } from '../../../src/data/unitPresentation'
import { getAllies, getWaveEnemies, isEnemyOnly } from '../../../src/data/unitRoster'
import { getShowcasePose, SHOWCASE_POSE_SECONDS } from '../../../src/game/lobby/poses'
import { EMPTY_HERO_FILTER, filterHeroes, formsOf, type HeroEntry } from '../../../src/screens/heroes/heroTypes'
import { upgradeCapOf } from '../../../src/data/unitLevels'
import { SAGA_ARCS } from '../../../src/data/sagaArcs'

const ids = new Set(CATS.map((cat) => cat.id))
const maxCap = upgradeCapOf(SAGA_ARCS.map((arc) => arc.id))

describe('catálogo de presentación (specs/048 FR-011, FR-012, SC-001)', () => {
  it('los 46 aliados y las 35 unidades de oleada están en su pestaña', () => {
    expect(getAllies()).toHaveLength(46)
    expect(getWaveEnemies()).toHaveLength(35) // specs/075: +10
    expect(new Set([...getAllies(), ...getWaveEnemies()]).size).toBe(CATS.length)
  })

  it.each(getAllies().map((cat) => [cat.id, cat] as const))('%s: cita, procedencia, relato por forma, 3 escenas y un cómic', (_id, cat) => {
    const { quote, origin, lore, scenes } = getPresentation(cat.id)
    expect(quote && origin).toBeTruthy()
    expect(lore).toHaveLength(formsOf(cat).length)
    expect(scenes.length).toBeGreaterThanOrEqual(3)
    expect(scenes[0].level).toBe(1)
    expect(scenes.every((scene) => scene.level <= maxCap)).toBe(true)
    expect(scenes.some((scene) => scene.kind === 'comic' && scene.panels.length >= 3)).toBe(true)
  })

  it.each(getWaveEnemies().filter((cat) => isEnemyOnly(cat.id)).map((cat) => [cat.id]))('%s (enemigo): cita, procedencia, relato y escena', (id) => {
    const { quote, origin, lore, scenes } = getPresentation(id)
    expect(quote && origin && lore[0]).toBeTruthy()
    expect(scenes.length).toBeGreaterThanOrEqual(1)
  })

  it('los identificadores de escena son únicos, los actores existen y ningún texto está vacío', () => {
    const scenes = CATS.flatMap((cat) => getPresentation(cat.id).scenes)
    expect(new Set(scenes.map((scene) => scene.id)).size).toBe(scenes.length)
    for (const scene of scenes) {
      expect(scene.title).not.toBe('')
      for (const panel of scene.panels) {
        expect(panel.text).not.toBe('')
        for (const actor of panel.cast) expect(ids.has(actor.unitId), actor.unitId).toBe(true)
      }
    }
  })

  it('un personaje sin presentación no falla', () => {
    expect(getPresentation('no-existe').scenes).toEqual([])
  })

  it('apertura por nivel, sin tope para enemigos, y recuento de nuevas', () => {
    const [first, second] = getPresentation('cat-yunque').scenes
    expect(isSceneOpen(first, 1)).toBe(true)
    expect(isSceneOpen(second, 4)).toBe(false)
    expect(isSceneOpen(second, 5)).toBe(true)
    expect(isSceneOpen(second, null)).toBe(true)
    expect(scenesOpenedAt('cat-yunque', 5)).toEqual([second])
    expect(countNewScenes('cat-yunque', 5, [])).toBe(2)
    expect(countNewScenes('cat-yunque', 5, [first.id, 'escena-retirada'])).toBe(1)
  })
})

describe('filtros (FR-005, SC-008)', () => {
  const entry = (id: string, locked: boolean, level = 1, inTeam = false): HeroEntry => ({ cat: CATS.find((cat) => cat.id === id)!, locked, level, inTeam })
  const entries = [entry('cat-migratorio', false, 4), entry('basic-cat', false, 2, true), entry('speed-cat', true)]
  const list = (part: object, side: 'ally' | 'enemy' = 'ally') => filterHeroes(entries, { ...EMPTY_HERO_FILTER, ...part }, side).map(({ cat }) => cat.id)

  it('sin filtros salen todos; por rareza también los bloqueados', () => {
    expect(list({})).toHaveLength(3)
    expect(list({ rarities: ['Especial'] })).toEqual(['speed-cat'])
  })

  it('por rasgo, habilidad o estado nunca sale lo bloqueado', () => {
    expect(list({ trait: 'Floating' })).toEqual(['cat-migratorio'])
    for (const trait of ['Red', 'Floating', 'Black', 'Angel', 'Alien', 'Zombie', 'Relic', 'Traitless']) expect(list({ trait })).not.toContain('speed-cat')
    expect(list({ state: 'owned' })).toEqual(['cat-migratorio', 'basic-cat'])
    expect(list({ state: 'team' })).toEqual(['basic-cat'])
  })

  it('ordena por nivel dejando lo bloqueado al final', () => {
    expect(list({ sortByLevel: true })).toEqual(['basic-cat', 'cat-migratorio', 'speed-cat'])
  })

  it('en Enemigos el rasgo es el propio', () => {
    expect(list({ trait: 'Traitless' }, 'enemy')).toEqual(['cat-migratorio', 'basic-cat'])
  })
})

describe('poses de la ficha (FR-006, FR-015)', () => {
  const rest = getShowcasePose('idle', 0, false)
  it.each(['attack', 'hit', 'spawn'] as const)('%s se mueve y vuelve al reposo', (name) => {
    expect(getShowcasePose(name, SHOWCASE_POSE_SECONDS[name] * 0.4, false)).not.toEqual(rest)
    expect(getShowcasePose(name, SHOWCASE_POSE_SECONDS[name], false)).toEqual(rest)
  })

  it.each(['attack', 'hit', 'spawn'] as const)('%s con movimiento reducido queda quieta durante la pose', (name) => {
    expect(getShowcasePose(name, 0.05, true)).toEqual({ ...getShowcasePose(name, 0.3, true), ...(name === 'hit' ? {} : {}) })
  })
})
