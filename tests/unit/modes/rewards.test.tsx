import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db, ensureDefaultProfile } from '../../../src/db'
import { loginState, LOGIN_REWARDS } from '../../../src/data/modes/rewardsCalendar'
import { claimAchievement, claimLoginReward, pendingRewards } from '../../../src/state/rewardActions'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { ChallengesScreen } from '../../../src/screens/challenges/ChallengesScreen'
import { LEVELS } from '../../../src/data/levels'

const day = (date: number) => new Date(2026, 11, date, 10).getTime()

beforeEach(async () => {
  await db.delete()
  await db.open()
  await ensureDefaultProfile()
  await useMetaStore.getState().hydrate()
})

describe('specs/069 — premio por días seguidos', () => {
  it('la racha sube día a día, se corta si faltas y vuelve a 1 tras el 7.º', () => {
    expect(loginState({ lastDateKey: '', streak: 0 }, day(1))).toEqual({ day: 1, claimed: false })
    expect(loginState({ lastDateKey: '2026-12-01', streak: 1 }, day(1))).toEqual({ day: 1, claimed: true })
    expect(loginState({ lastDateKey: '2026-12-01', streak: 1 }, day(2)).day).toBe(2)
    expect(loginState({ lastDateKey: '2026-12-01', streak: 3 }, day(3)).day).toBe(1)
    expect(loginState({ lastDateKey: '2026-12-07', streak: 7 }, day(8)).day).toBe(1)
  })

  it('cobrar da el premio del día una sola vez', () => {
    const before = useMetaStore.getState().currency
    expect(claimLoginReward(day(1))).toBe(true)
    expect(useMetaStore.getState().currency - before).toBe(LOGIN_REWARDS[0].currency)
    expect(claimLoginReward(day(1))).toBe(false)
    expect(claimLoginReward(day(2))).toBe(true)
    expect(useMetaStore.getState().modes.login).toEqual({ lastDateKey: '2026-12-02', streak: 2 })
  })
})

describe('specs/069 — logros', () => {
  it('solo se cobran al llegar a la meta y una vez', () => {
    expect(claimAchievement('wins-10')).toBe(false)
    useMetaStore.setState({ completedLevelIds: LEVELS.slice(0, 10).map(({ id }) => id) })
    const before = useMetaStore.getState().currency
    expect(pendingRewards(useMetaStore.getState(), day(1))).toBeGreaterThanOrEqual(2)
    expect(claimAchievement('wins-10')).toBe(true)
    expect(useMetaStore.getState().currency - before).toBe(1000)
    expect(claimAchievement('wins-10')).toBe(false)
  })

  it('el apartado Premios cobra el día', () => {
    render(<ChallengesScreen onNavigate={vi.fn()} />)
    fireEvent.click(screen.getByRole('tab', { name: 'Premios' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cobrar' }))
    expect(screen.getByRole('button', { name: 'Cobrado' })).toBeDisabled()
  })
})
