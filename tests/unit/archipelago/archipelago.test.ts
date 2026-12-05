import { beforeAll, describe, expect, it, vi } from 'vitest'
import { CATS } from '../../../src/data/cats'
import { EVENT_BANNERS, getAllTreasureIds, isEventActive } from '../../../src/data/events'
import { ARCHIPIELAGO_LEVELS, IMPERIO_CAP1_LEVELS, IMPERIO_CAP4_LEVELS, LEVELS } from '../../../src/data/levels'
import { bossPhasesFor } from '../../../src/data/bossPhases'
import { ENEMY_PRESENTATION } from '../../../src/data/presentation/enemies'
import { findArcByLevelId, SAGA_ARCS } from '../../../src/data/sagaArcs'
import { TREASURE_SETS } from '../../../src/data/treasureSets'
import { resolveUnitDesign } from '../../../src/data/unitDesigns'
import { CAT_ART } from '../../../src/game/cats/catArt'
import { CAT_VIEW_BOX } from '../../../src/game/cats/catBoxes'
import { localizeContent } from '../../../src/i18n/content'
import { getLobbySagas, regionLabel } from '../../../src/screens/lobby/sagas'
import { buildPlaces, seasonOf } from '../../../src/screens/map/world/worldModel'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { playStage, referenceTeam } from '../balance/campaign'

const REGION = 'archipielago-de-verano'
const NEW_ENEMIES = [
  'enemy-cangrejo-tenaza',
  'enemy-gaviota-ladrona',
  'enemy-pulpo-tintero',
  'enemy-erizo-coral',
  'enemy-rata-corsaria',
  'enemy-capitan-ancla',
  'enemy-calabazon',
  'enemy-calabacita',
  'enemy-muneco-escarcha',
  'enemy-abejorro-polen',
]
const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12).getTime()
const banner = (id: string) => EVENT_BANNERS.find((b) => b.id === id)!

describe('specs/075 — enemigos nuevos', () => {
  it.each(NEW_ENEMIES)('%s tiene datos, dibujo, encuadre, presentación, diseño y nombre traducido', (id) => {
    const cat = CATS.find((c) => c.id === id)
    expect(cat).toBeDefined()
    expect(CAT_ART[id]).toBeDefined()
    expect(CAT_VIEW_BOX[id]).toBeDefined()
    expect(ENEMY_PRESENTATION[id]).toBeDefined()
    expect(resolveUnitDesign(id)).toBeDefined()
    expect(localizeContent(cat!.name, 'en')).not.toBe(cat!.name)
  })

  it('el Calabazón deja una Calabacita al caer', () => {
    expect(CATS.find((c) => c.id === 'enemy-calabazon')!.abilities).toContainEqual({ kind: 'SummonOnDeath', summonCatId: 'enemy-calabacita', count: 1 })
  })
})

describe('specs/075 — Archipiélago de Verano: datos', () => {
  it('32 etapas tras el Capítulo 4, con su arco, tesoros y jefe por fases', () => {
    expect(ARCHIPIELAGO_LEVELS).toHaveLength(32)
    const after = LEVELS.indexOf(IMPERIO_CAP4_LEVELS[47]) + 1
    expect(LEVELS.slice(after, after + 32)).toEqual(ARCHIPIELAGO_LEVELS)
    for (const level of ARCHIPIELAGO_LEVELS) expect(findArcByLevelId(level.id)?.id).toBe('arco-archipielago-de-verano')
    const boss = ARCHIPIELAGO_LEVELS[31]
    expect(boss.enemyWave.map(({ catId }) => catId)).toContain('enemy-capitan-ancla')
    expect(bossPhasesFor(boss)?.[0].catId).toBe('enemy-capitan-ancla')
    expect(ARCHIPIELAGO_LEVELS.slice(0, 31).every(({ enemyWave }) => enemyWave.every(({ catId }) => catId !== 'enemy-capitan-ancla'))).toBe(true)
    const treasures = getAllTreasureIds()
    expect(new Set(treasures).size).toBe(treasures.length)
    expect(TREASURE_SETS.find(({ id }) => id === 'set-archipielago-de-verano')!.treasureIds).toEqual(ARCHIPIELAGO_LEVELS.map(({ treasureId }) => treasureId))
    const arc = SAGA_ARCS.find(({ id }) => id === 'arco-archipielago-de-verano')!
    for (const text of [arc.name, ARCHIPIELAGO_LEVELS[0].name]) expect(localizeContent(text, 'en')).not.toBe(text)
  })

  it('saga en el lobby, verano y cuatro lugares con el faro y el barco', () => {
    expect(regionLabel(REGION)).toBe('Archipiélago de Verano')
    expect(getLobbySagas(LEVELS).find(({ id }) => id === REGION)?.castCatIds.length).toBeGreaterThan(0)
    expect(seasonOf(REGION)).toBe('summer')
    const nodes = ARCHIPIELAGO_LEVELS.map((level, index) => ({ level, index, state: 'locked' as const }))
    const places = buildPlaces(nodes, [], REGION)
    expect(places.map(({ art, name }) => [art, name])).toEqual([
      ['faro', 'Faro Concha'],
      ['puerto', 'Cala Espuma'],
      ['dunas', 'Dunas Salinas'],
      ['barco', 'Bahía del Ancla'],
    ])
    for (const { name } of places) expect(localizeContent(name, 'fr')).not.toBe(name)
  })

  it('ganar el jefe del Capítulo 4 abre el Archipiélago', () => {
    useMetaStore.setState({ highestUnlockedLevelIndex: 0 })
    useMetaStore.getState().unlockNextLevel('imperio-cap4-etapa-48')
    expect(LEVELS[useMetaStore.getState().highestUnlockedLevelIndex].id).toBe('archipielago-etapa-1')
  })
})

describe('specs/075 — eventos con enemigo propio', () => {
  it('Faroles, Primavera y la nueva Nieve de Cascabel traen su enemigo', () => {
    const cast = (id: string) => banner(id).specialStage.enemyWave.map(({ catId }) => catId)
    expect(cast('evento-noche-de-faroles')).toContain('enemy-calabazon')
    expect(cast('evento-festival-de-primavera')).toContain('enemy-abejorro-polen')
    expect(cast('evento-nieve-de-cascabel')).toContain('enemy-muneco-escarcha')
    expect(isEventActive(banner('evento-nieve-de-cascabel'), at(2026, 12, 24))).toBe(true)
    expect(isEventActive(banner('evento-nieve-de-cascabel'), at(2026, 12, 27))).toBe(false)
    expect(localizeContent('Nieve de Cascabel', 'zh')).not.toBe('Nieve de Cascabel')
  })
})

/** FR-003. Etapas 1–31 a nivel 40; el jefe pide el tope 50. */
const LEVEL_FOR = (stage: number) => (stage === 32 ? 50 : 40)

describe('specs/075 — Archipiélago de Verano: campaña', () => {
  const team = [...referenceTeam(IMPERIO_CAP1_LEVELS[47]), 'cat-veterano'].slice(-10)

  beforeAll(() => {
    let seed = 75
    vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 48271) % 2147483647) / 2147483647)
    return () => vi.restoreAllMocks()
  })

  it.each(ARCHIPIELAGO_LEVELS.map((level, i) => [i + 1, level] as const))('etapa %i: el equipo de referencia gana', (stage, level) => {
    const result = playStage(level, LEVEL_FOR(stage), team)
    expect(result, JSON.stringify(result)).toMatchObject({ won: true })
  }, 30_000)

  it('el jefe no cae a nivel 40', () => {
    expect(playStage(ARCHIPIELAGO_LEVELS[31], 40, team).won).toBe(false)
  }, 60_000)
})
