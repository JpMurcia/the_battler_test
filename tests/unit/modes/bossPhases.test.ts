import { describe, expect, it } from 'vitest'
import { bossPhasesFor } from '../../../src/data/bossPhases'
import { resolveLevel } from '../../../src/data/events'
import { LEVELS } from '../../../src/data/levels'
import { starStageId } from '../../../src/data/modes/stars'
import { useGameStore } from '../../../src/state/useGameStore'

describe('specs/071 — jefes por fases', () => {
  it('solo las etapas de jefe de arco y sus versiones de modo', () => {
    const boss = LEVELS.find(({ id }) => id === 'imperio-cap1-etapa-48')!
    expect(bossPhasesFor(boss)?.map(({ atHpPercent }) => atHpPercent)).toEqual([50, 25])
    expect(bossPhasesFor(LEVELS.find(({ id }) => id === 'imperio-cap1-etapa-47'))).toBeUndefined()
    expect(bossPhasesFor(resolveLevel(starStageId(boss.id, 3)))).toHaveLength(2)
  })

  it('startLevel carga las fases del jefe', () => {
    useGameStore.getState().startLevel('imperio-cap1-etapa-48')
    expect(useGameStore.getState().enrage).toHaveLength(2)
    useGameStore.getState().startLevel('imperio-cap1-etapa-1')
    expect(useGameStore.getState().enrage).toBeUndefined()
  })
})
