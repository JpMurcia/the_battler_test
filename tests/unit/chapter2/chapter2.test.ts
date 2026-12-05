import { beforeAll, describe, expect, it, vi } from 'vitest'
import { getAllTreasureIds } from '../../../src/data/events'
import { IMPERIO_CAP1_LEVELS, IMPERIO_CAP2_LEVELS, LEVELS } from '../../../src/data/levels'
import { findArcByLevelId, SAGA_ARCS } from '../../../src/data/sagaArcs'
import { TREASURE_SETS } from '../../../src/data/treasureSets'
import { localizeContent } from '../../../src/i18n/content'
import { getLobbySagas, regionLabel } from '../../../src/screens/lobby/sagas'
import { regionBackdrop } from '../../../src/screens/map/mapModel'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { playStage, referenceTeam } from '../balance/campaign'

const ARC = 'arco-imperio-de-los-gatos-cap2'

describe('specs/060 — Capítulo 2: datos', () => {
  it('48 etapas en LEVELS justo después de la última del Capítulo 1', () => {
    expect(IMPERIO_CAP2_LEVELS).toHaveLength(48)
    const after = LEVELS.indexOf(IMPERIO_CAP1_LEVELS[47]) + 1
    expect(LEVELS.slice(after, after + 48)).toEqual(IMPERIO_CAP2_LEVELS)
  })

  it('cada etapa repite la oleada de su par del Capítulo 1 con base y recompensa mayores y sin desbloquear gatos', () => {
    IMPERIO_CAP2_LEVELS.forEach((level, i) => {
      const cap1 = IMPERIO_CAP1_LEVELS[i]
      expect(level.enemyWave).toEqual(cap1.enemyWave)
      expect(level.enemyBaseHp).toBeGreaterThan(cap1.enemyBaseHp)
      expect(level.currencyReward).toBeGreaterThan(cap1.currencyReward)
      expect(level.firstVictoryUnlockCatId).toBeUndefined()
      expect(level.region).toBe('imperio-de-los-gatos-cap2')
    })
  })

  it('ids y tesoros únicos y nuevos', () => {
    const ids = new Set(LEVELS.map((level) => level.id))
    expect(ids.size).toBe(LEVELS.length)
    const treasures = getAllTreasureIds()
    expect(new Set(treasures).size).toBe(treasures.length)
    for (const level of IMPERIO_CAP2_LEVELS) expect(treasures).toContain(level.treasureId)
  })

  it('el arco agrupa las 48 etapas, más fuerte que el Capítulo 1, con el jefe en la 48', () => {
    const arc = SAGA_ARCS.find(({ id }) => id === ARC)!
    const cap1 = SAGA_ARCS.find(({ id }) => id === 'arco-imperio-de-los-gatos-cap1')!
    expect(arc.levelIds).toEqual(IMPERIO_CAP2_LEVELS.map(({ id }) => id))
    expect(arc.enemyStrengthMultiplier).toBeGreaterThan(cap1.enemyStrengthMultiplier)
    expect(arc.bossLevelId).toBe('imperio-cap2-etapa-48')
    expect(IMPERIO_CAP2_LEVELS[47].enemyWave.some(({ catId }) => catId === arc.bossCatId)).toBe(true)
    for (const level of IMPERIO_CAP2_LEVELS) expect(findArcByLevelId(level.id)?.id).toBe(ARC)
  })

  it('su set de tesoros reúne los 48', () => {
    const set = TREASURE_SETS.find(({ id }) => id === 'set-imperio-de-los-gatos-cap2')!
    expect(set.treasureIds).toEqual(IMPERIO_CAP2_LEVELS.map(({ treasureId }) => treasureId))
  })

  it('ganar el jefe del Capítulo 1 abre la primera etapa del Capítulo 2', () => {
    useMetaStore.setState({ highestUnlockedLevelIndex: 0 })
    useMetaStore.getState().unlockNextLevel('imperio-cap1-etapa-48')
    expect(LEVELS[useMetaStore.getState().highestUnlockedLevelIndex].id).toBe('imperio-cap2-etapa-1')
  })

  it('tiene su pestaña, su saga en el lobby, su fondo y nombres en los cuatro idiomas', () => {
    expect(regionLabel('imperio-de-los-gatos-cap2')).toBe('Capítulo 2')
    expect(getLobbySagas(LEVELS).map(({ id }) => id)).toContain('imperio-de-los-gatos-cap2')
    expect(regionBackdrop('imperio-de-los-gatos-cap2')).not.toBe(regionBackdrop('imperio-de-los-gatos-cap1'))
    for (const text of ['Capítulo 2', 'Imperio de los Gatos — Capítulo 2', 'Set Imperio de los Gatos — Capítulo 2', IMPERIO_CAP2_LEVELS[0].name]) {
      for (const locale of ['en', 'zh', 'fr'] as const) expect(localizeContent(text, locale), `${text} ${locale}`).not.toBe(text)
    }
  })
})

/**
 * specs/060 (FR-005). Simulación con el equipo con el que se termina el Capítulo 1: las etapas 1–33 se ganan con sus
 * 5 principales a nivel 15 (el del jefe del Capítulo 1), las 34–47 a 20 y el jefe pide el tope, 30.
 */
const CAP2_LEVEL_FOR = (stage: number) => (stage === 48 ? 30 : stage >= 34 ? 20 : 15)

describe('specs/060 — Capítulo 2: campaña', () => {
  const team = [...referenceTeam(IMPERIO_CAP1_LEVELS[47]), 'cat-veterano'].slice(-10)

  beforeAll(() => {
    let seed = 51
    vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 48271) % 2147483647) / 2147483647)
    return () => vi.restoreAllMocks()
  })

  it.each(IMPERIO_CAP2_LEVELS.map((level, i) => [i + 1, level] as const))('etapa %i: el equipo de referencia gana', (stage, level) => {
    const result = playStage(level, CAP2_LEVEL_FOR(stage), team)
    expect(result, JSON.stringify(result)).toMatchObject({ won: true })
  }, 30_000)

  it('es más difícil que el Capítulo 1: el jefe no cae a nivel 25 y la etapa 40 no cae a nivel 15', () => {
    expect(playStage(IMPERIO_CAP2_LEVELS[47], 25, team).won).toBe(false)
    expect(playStage(IMPERIO_CAP2_LEVELS[39], 15, team).won).toBe(false)
  }, 60_000)
})
