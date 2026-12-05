import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db, ensureDefaultProfile } from '../../../src/db'
import { resolveLevel } from '../../../src/data/events'
import { LEVELS } from '../../../src/data/levels'
import { getMissionEnergyCost } from '../../../src/data/missionEnergyCost'
import { TOWER_FLOORS, towerReward, towerStageId } from '../../../src/data/modes/tower'
import { grantVictory } from '../../../src/state/battleRewards'
import { isModeLocked, nextModeStageId } from '../../../src/state/modeHandlers'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { ChallengesScreen } from '../../../src/screens/challenges/ChallengesScreen'

beforeEach(async () => {
  await db.delete()
  await db.open()
  await ensureDefaultProfile()
  await useMetaStore.getState().hydrate()
  useMetaStore.setState({ completedLevelIds: LEVELS.slice(0, 3).map(({ id }) => id) })
})

describe('specs/068 — Torre Felina', () => {
  it('30 pisos, sin energía, cada vez más fuertes', () => {
    expect(resolveLevel(towerStageId(0))).toBeUndefined()
    expect(resolveLevel(towerStageId(TOWER_FLOORS + 1))).toBeUndefined()
    const strengths = Array.from({ length: TOWER_FLOORS }, (_, index) => resolveLevel(towerStageId(index + 1))!.rules!.enemyStrengthMultiplier!)
    expect(getMissionEnergyCost(towerStageId(1))).toBe(0)
    expect(strengths[TOWER_FLOORS - 1]).toBeGreaterThan(strengths[0])
  })

  it('cada piso pide el anterior y paga una vez; cada 5, premio grande', () => {
    expect(isModeLocked(towerStageId(1))).toBe(false)
    expect(isModeLocked(towerStageId(2))).toBe(true)
    const before = useMetaStore.getState().gachaCurrency
    for (let floor = 1; floor <= 5; floor += 1) grantVictory(towerStageId(floor))
    expect(useMetaStore.getState().modes.towerFloor).toBe(5)
    expect(useMetaStore.getState().gachaCurrency - before).toBe(towerReward(5).gachaCurrency)
    expect(grantVictory(towerStageId(3)).notes[0].key).toBe('mode.noReward')
    expect(nextModeStageId(towerStageId(5))).toBe(towerStageId(6))
    expect(nextModeStageId(towerStageId(TOWER_FLOORS))).toBeNull()
  })

  it('el apartado muestra el piso siguiente', () => {
    useMetaStore.getState().updateModes({ towerFloor: 4 })
    render(<ChallengesScreen onNavigate={vi.fn()} />)
    fireEvent.click(screen.getByRole('tab', { name: 'Torre Felina' }))
    expect(screen.getByRole('heading', { name: 'Piso 5' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '4')
  })
})
