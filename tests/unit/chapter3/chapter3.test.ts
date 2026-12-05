import { beforeAll, describe, expect, it, vi } from 'vitest'
import { getAllTreasureIds } from '../../../src/data/events'
import { IMPERIO_CAP1_LEVELS, IMPERIO_CAP2_LEVELS, IMPERIO_CAP3_LEVELS, LEVELS } from '../../../src/data/levels'
import { findArcByLevelId, SAGA_ARCS } from '../../../src/data/sagaArcs'
import { TREASURE_SETS } from '../../../src/data/treasureSets'
import { nextCapStep, upgradeCapOf } from '../../../src/data/unitLevels'
import { localizeContent } from '../../../src/i18n/content'
import { getLobbySagas, regionLabel } from '../../../src/screens/lobby/sagas'
import { regionBackdrop } from '../../../src/screens/map/mapModel'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { playStage, referenceTeam } from '../balance/campaign'

const ARC = 'arco-imperio-de-los-gatos-cap3'
const CAP1 = 'arco-imperio-de-los-gatos-cap1'
const CAP2 = 'arco-imperio-de-los-gatos-cap2'

describe('specs/063 — Capítulo 3: datos', () => {
  it('48 etapas en LEVELS justo después de la última del Capítulo 2', () => {
    expect(IMPERIO_CAP3_LEVELS).toHaveLength(48)
    const after = LEVELS.indexOf(IMPERIO_CAP2_LEVELS[47]) + 1
    expect(LEVELS.slice(after, after + 48)).toEqual(IMPERIO_CAP3_LEVELS)
  })

  it('cada etapa repite la oleada de su par con base y recompensa mayores que en el Capítulo 2', () => {
    IMPERIO_CAP3_LEVELS.forEach((level, i) => {
      expect(level.enemyWave).toEqual(IMPERIO_CAP1_LEVELS[i].enemyWave)
      expect(level.enemyBaseHp).toBeGreaterThan(IMPERIO_CAP2_LEVELS[i].enemyBaseHp)
      expect(level.currencyReward).toBeGreaterThan(IMPERIO_CAP2_LEVELS[i].currencyReward)
      expect(level.firstVictoryUnlockCatId).toBeUndefined()
      expect(level.region).toBe('imperio-de-los-gatos-cap3')
    })
  })

  it('ids y tesoros únicos y nuevos', () => {
    expect(new Set(LEVELS.map((level) => level.id)).size).toBe(LEVELS.length)
    const treasures = getAllTreasureIds()
    expect(new Set(treasures).size).toBe(treasures.length)
    for (const level of IMPERIO_CAP3_LEVELS) expect(treasures).toContain(level.treasureId)
  })

  it('el arco agrupa las 48 etapas, más fuerte que el Capítulo 2, con el jefe en la 48', () => {
    const arc = SAGA_ARCS.find(({ id }) => id === ARC)!
    const cap2 = SAGA_ARCS.find(({ id }) => id === CAP2)!
    expect(arc.levelIds).toEqual(IMPERIO_CAP3_LEVELS.map(({ id }) => id))
    expect(arc.enemyStrengthMultiplier).toBeGreaterThan(cap2.enemyStrengthMultiplier)
    expect(arc.bossLevelId).toBe('imperio-cap3-etapa-48')
    for (const level of IMPERIO_CAP3_LEVELS) expect(findArcByLevelId(level.id)?.id).toBe(ARC)
  })

  it('su set de tesoros reúne los 48', () => {
    const set = TREASURE_SETS.find(({ id }) => id === 'set-imperio-de-los-gatos-cap3')!
    expect(set.treasureIds).toEqual(IMPERIO_CAP3_LEVELS.map(({ treasureId }) => treasureId))
  })

  it('completar el Capítulo 2 sube el tope de nivel a 40', () => {
    expect(upgradeCapOf([CAP1])).toBe(30)
    expect(upgradeCapOf([CAP1, CAP2])).toBe(40)
    expect(nextCapStep([CAP1])).toMatchObject({ cap: 40, arcName: expect.stringContaining('Capítulo 2') })
    expect(nextCapStep([CAP1, CAP2])).toMatchObject({ cap: 50 }) // specs/072
  })

  it('ganar el jefe del Capítulo 2 abre la primera etapa del Capítulo 3', () => {
    useMetaStore.setState({ highestUnlockedLevelIndex: 0 })
    useMetaStore.getState().unlockNextLevel('imperio-cap2-etapa-48')
    expect(LEVELS[useMetaStore.getState().highestUnlockedLevelIndex].id).toBe('imperio-cap3-etapa-1')
  })

  it('tiene su pestaña, su saga en el lobby, su fondo y nombres en los cuatro idiomas', () => {
    expect(regionLabel('imperio-de-los-gatos-cap3')).toBe('Capítulo 3')
    expect(getLobbySagas(LEVELS).map(({ id }) => id)).toContain('imperio-de-los-gatos-cap3')
    expect(regionBackdrop('imperio-de-los-gatos-cap3')).not.toBe(regionBackdrop('imperio-de-los-gatos-cap2'))
    for (const text of ['Capítulo 3', 'Imperio de los Gatos — Capítulo 3', 'Set Imperio de los Gatos — Capítulo 3', IMPERIO_CAP3_LEVELS[0].name]) {
      for (const locale of ['en', 'zh', 'fr'] as const) expect(localizeContent(text, locale), `${text} ${locale}`).not.toBe(text)
    }
  })
})

/**
 * specs/063 (FR-005). Mismo equipo que la `060`: las etapas 1–47 se ganan a nivel 25 (por debajo del 30 con que se
 * termina el Capítulo 2) y el jefe pide el nuevo tope, 40.
 */
const CAP3_LEVEL_FOR = (stage: number) => (stage === 48 ? 40 : 25)

describe('specs/063 — Capítulo 3: campaña', () => {
  const team = [...referenceTeam(IMPERIO_CAP1_LEVELS[47]), 'cat-veterano'].slice(-10)

  beforeAll(() => {
    let seed = 51
    vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 48271) % 2147483647) / 2147483647)
    return () => vi.restoreAllMocks()
  })

  it.each(IMPERIO_CAP3_LEVELS.map((level, i) => [i + 1, level] as const))('etapa %i: el equipo de referencia gana', (stage, level) => {
    const result = playStage(level, CAP3_LEVEL_FOR(stage), team)
    expect(result, JSON.stringify(result)).toMatchObject({ won: true })
  }, 30_000)

  it('es más difícil que el Capítulo 2: el jefe no cae a nivel 35 y la etapa 16 no cae a nivel 20', () => {
    expect(playStage(IMPERIO_CAP3_LEVELS[47], 35, team).won).toBe(false)
    expect(playStage(IMPERIO_CAP3_LEVELS[15], 20, team).won).toBe(false)
  }, 60_000)
})
