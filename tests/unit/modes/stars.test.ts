import { beforeEach, describe, expect, it } from 'vitest'
import { db, ensureDefaultProfile } from '../../../src/db'
import { resolveLevel } from '../../../src/data/events'
import { LEVELS } from '../../../src/data/levels'
import { STAR_REGIONS, starReward, starStageId } from '../../../src/data/modes/stars'
import { findArcByLevelId } from '../../../src/data/sagaArcs'
import { grantVictory } from '../../../src/state/battleRewards'
import { isModeLocked, nextModeStageId } from '../../../src/state/modeHandlers'
import { useMetaStore } from '../../../src/state/useMetaStore'

const [first, second] = LEVELS.filter((level) => level.region === STAR_REGIONS[0])

beforeEach(async () => {
  await db.delete()
  await db.open()
  await ensureDefaultProfile()
  await useMetaStore.getState().hydrate()
})

describe('specs/067 — estrellas de dificultad', () => {
  it('★2 y ★3 son la misma etapa con enemigos ×1,3 y ×1,6 sobre el arco', () => {
    const arc = findArcByLevelId(first.id)?.enemyStrengthMultiplier ?? 1
    const two = resolveLevel(starStageId(first.id, 2))!
    const three = resolveLevel(starStageId(first.id, 3))!
    expect(two.enemyWave).toEqual(first.enemyWave)
    expect(two.rules?.enemyStrengthMultiplier).toBeCloseTo(arc * 1.3, 2)
    expect(three.rules?.enemyStrengthMultiplier).toBeCloseTo(arc * 1.6, 2)
    expect(two.treasureId).toBeUndefined()
    expect(resolveLevel(starStageId('level-1', 2))).toBeUndefined()
  })

  it('★2 pide la etapa ganada y ★3 la ★2', () => {
    expect(isModeLocked(starStageId(first.id, 2))).toBe(true)
    useMetaStore.setState({ completedLevelIds: [first.id, second.id] })
    expect(isModeLocked(starStageId(first.id, 2))).toBe(false)
    expect(isModeLocked(starStageId(first.id, 3))).toBe(true)
    grantVictory(starStageId(first.id, 2))
    expect(isModeLocked(starStageId(first.id, 3))).toBe(false)
  })

  it('premia la primera vez y sigue con la siguiente estrella', () => {
    useMetaStore.setState({ completedLevelIds: [first.id, second.id] })
    const before = useMetaStore.getState()
    const summary = grantVictory(starStageId(first.id, 2))
    const reward = starReward(first, 2)
    expect(useMetaStore.getState().currency - before.currency).toBe(reward.currency)
    expect(useMetaStore.getState().npCurrency - before.npCurrency).toBe(reward.np)
    expect(summary.notes[0]).toEqual({ key: 'mode.star.new', value: '★★' })
    expect(grantVictory(starStageId(first.id, 2)).notes[0].key).toBe('mode.noReward')
    expect(nextModeStageId(starStageId(first.id, 2))).toBe(starStageId(first.id, 3))
    expect(nextModeStageId(starStageId(first.id, 3))).toBe(starStageId(second.id, 2))
    expect(useMetaStore.getState().completedLevelIds).toEqual([first.id, second.id])
  })
})
