import { describe, expect, it } from 'vitest'
import type { Level } from '../../../src/data/levels'
import type { LevelState } from '../../../src/data/levelState'
import { buildPlaces, currentPlaceIndex, nextStageOf, PLACES, seasonOf, STAGES_PER_PLACE, type StageNode } from '../../../src/screens/map/world/worldModel'

const node = (i: number, state: LevelState, treasureId?: string): StageNode => ({
  level: { id: `l${i}`, name: `Etapa ${i + 1}`, treasureId } as Level,
  index: i,
  state,
})
const chapter = (completed: number, unlocked = completed + 1) =>
  Array.from({ length: 48 }, (_, i) => node(i, i < completed ? 'completed' : i < unlocked ? 'unlocked' : 'locked', `t${i}`))

describe('specs/064 — modelo del Mundo Felino', () => {
  it('cada capítulo es una estación; el resto de regiones sigue con el mapa de nodos', () => {
    expect(seasonOf('imperio-de-los-gatos-cap1')).toBe('spring')
    expect(seasonOf('imperio-de-los-gatos-cap2')).toBe('autumn')
    expect(seasonOf('imperio-de-los-gatos-cap3')).toBe('winter')
    expect(seasonOf('imperio-de-los-gatos')).toBeUndefined()
  })

  it('48 etapas forman los 6 lugares, 8 por lugar y en orden', () => {
    const places = buildPlaces(chapter(0), [])
    expect(places).toHaveLength(PLACES.length)
    expect(places.map(({ name }) => name)).toEqual(PLACES.map(({ name }) => name))
    places.forEach((place, order) => {
      expect(place.stages).toHaveLength(STAGES_PER_PLACE)
      expect(place.stages[0].index).toBe(order * STAGES_PER_PLACE)
    })
  })

  it('estado de cada lugar: hecho, en curso o bloqueado', () => {
    const places = buildPlaces(chapter(10), [])
    expect(places.map(({ state }) => state)).toEqual(['done', 'current', 'locked', 'locked', 'locked', 'locked'])
    expect(places[1].completed).toBe(2)
    expect(currentPlaceIndex(places)).toBe(1)
    expect(nextStageOf(places[1])?.level.id).toBe('l10')
  })

  it('capítulo cerrado: el jugador queda en el último lugar; nada abierto da -1', () => {
    const done = buildPlaces(chapter(48), [])
    expect(done.every(({ state }) => state === 'done')).toBe(true)
    expect(currentPlaceIndex(done)).toBe(5)
    expect(nextStageOf(done[5])?.level.id).toBe('l47')
    expect(currentPlaceIndex(buildPlaces(chapter(0, 0), []))).toBe(-1)
  })

  it('cuenta los tesoros de cada lugar', () => {
    const places = buildPlaces(chapter(0), ['t0', 't3', 't9'])
    expect(places[0].treasures).toEqual({ obtained: 2, total: 8 })
    expect(places[1].treasures).toEqual({ obtained: 1, total: 8 })
  })
})
