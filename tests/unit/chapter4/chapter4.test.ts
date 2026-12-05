import { beforeAll, describe, expect, it, vi } from 'vitest'
import { getAllTreasureIds } from '../../../src/data/events'
import { IMPERIO_CAP1_LEVELS, IMPERIO_CAP3_LEVELS, IMPERIO_CAP4_LEVELS, LEVELS } from '../../../src/data/levels'
import { findArcByLevelId, SAGA_ARCS } from '../../../src/data/sagaArcs'
import { TREASURE_SETS } from '../../../src/data/treasureSets'
import { nextCapStep, upgradeCapOf } from '../../../src/data/unitLevels'
import { localizeContent } from '../../../src/i18n/content'
import { getLobbySagas, regionLabel } from '../../../src/screens/lobby/sagas'
import { seasonOf } from '../../../src/screens/map/world/worldModel'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { playStage, referenceTeam } from '../balance/campaign'

const ARC = 'arco-imperio-de-los-gatos-cap4'
const CAPS = ['arco-imperio-de-los-gatos-cap1', 'arco-imperio-de-los-gatos-cap2', 'arco-imperio-de-los-gatos-cap3']

describe('specs/072 — Capítulo 4: datos', () => {
  it('48 etapas tras el Capítulo 3, más duras y mejor pagadas', () => {
    expect(IMPERIO_CAP4_LEVELS).toHaveLength(48)
    const after = LEVELS.indexOf(IMPERIO_CAP3_LEVELS[47]) + 1
    expect(LEVELS.slice(after, after + 48)).toEqual(IMPERIO_CAP4_LEVELS)
    IMPERIO_CAP4_LEVELS.forEach((level, i) => {
      expect(level.enemyWave).toEqual(IMPERIO_CAP1_LEVELS[i].enemyWave)
      expect(level.enemyBaseHp).toBeGreaterThan(IMPERIO_CAP3_LEVELS[i].enemyBaseHp)
      expect(level.currencyReward).toBeGreaterThan(IMPERIO_CAP3_LEVELS[i].currencyReward)
      expect(findArcByLevelId(level.id)?.id).toBe(ARC)
    })
  })

  it('arco, tesoros, tope 50, verano y nombres', () => {
    const arc = SAGA_ARCS.find(({ id }) => id === ARC)!
    expect(arc.enemyStrengthMultiplier).toBeGreaterThan(SAGA_ARCS.find(({ id }) => id === CAPS[2])!.enemyStrengthMultiplier)
    const treasures = getAllTreasureIds()
    expect(new Set(treasures).size).toBe(treasures.length)
    expect(TREASURE_SETS.find(({ id }) => id === 'set-imperio-de-los-gatos-cap4')!.treasureIds).toEqual(IMPERIO_CAP4_LEVELS.map(({ treasureId }) => treasureId))
    expect(upgradeCapOf(CAPS)).toBe(50)
    expect(nextCapStep(CAPS)).toBeUndefined()
    expect(seasonOf('imperio-de-los-gatos-cap4')).toBe('summer')
    expect(regionLabel('imperio-de-los-gatos-cap4')).toBe('Capítulo 4')
    expect(getLobbySagas(LEVELS).map(({ id }) => id)).toContain('imperio-de-los-gatos-cap4')
    for (const text of ['Capítulo 4', arc.name, IMPERIO_CAP4_LEVELS[0].name]) expect(localizeContent(text, 'en')).not.toBe(text)
  })

  it('ganar el jefe del Capítulo 3 abre el Capítulo 4', () => {
    useMetaStore.setState({ highestUnlockedLevelIndex: 0 })
    useMetaStore.getState().unlockNextLevel('imperio-cap3-etapa-48')
    expect(LEVELS[useMetaStore.getState().highestUnlockedLevelIndex].id).toBe('imperio-cap4-etapa-1')
  })
})

/** specs/072 (FR-003). Etapas 1–47 a nivel 30 (bajo el 40 con que se acaba el Capítulo 3); el jefe pide el tope 50. */
const CAP4_LEVEL_FOR = (stage: number) => (stage === 48 ? 50 : 30)

describe('specs/072 — Capítulo 4: campaña', () => {
  const team = [...referenceTeam(IMPERIO_CAP1_LEVELS[47]), 'cat-veterano'].slice(-10)

  beforeAll(() => {
    let seed = 51
    vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 48271) % 2147483647) / 2147483647)
    return () => vi.restoreAllMocks()
  })

  it.each(IMPERIO_CAP4_LEVELS.map((level, i) => [i + 1, level] as const))('etapa %i: el equipo de referencia gana', (stage, level) => {
    const result = playStage(level, CAP4_LEVEL_FOR(stage), team)
    expect(result, JSON.stringify(result)).toMatchObject({ won: true })
  }, 30_000)

  it('el jefe no cae a nivel 40', () => {
    expect(playStage(IMPERIO_CAP4_LEVELS[47], 40, team).won).toBe(false)
  }, 60_000)
})
