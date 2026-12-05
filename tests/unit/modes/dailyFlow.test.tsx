import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db, ensureDefaultProfile } from '../../../src/db'
import { buildDailyStage, DAILY_REWARD, dailyStageId } from '../../../src/data/modes/dailyChallenge'
import { localDateKey } from '../../../src/data/modes/progress'
import { forgetModeStage, registerModeBuilder } from '../../../src/data/modes/resolveModeStage'
import { LEVELS } from '../../../src/data/levels'
import { grantVictory } from '../../../src/state/battleRewards'
import { enterStage, getEntryBlock } from '../../../src/state/stageEntry'
import { useGameStore } from '../../../src/state/useGameStore'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { ChallengesScreen } from '../../../src/screens/challenges/ChallengesScreen'

beforeEach(async () => {
  await db.delete()
  await db.open()
  await ensureDefaultProfile()
  await useMetaStore.getState().hydrate()
  useGameStore.getState().reset()
})

const unlockChallenges = () => useMetaStore.setState({ completedLevelIds: LEVELS.slice(0, 3).map(({ id }) => id) })

describe('specs/066 — Reto del día', () => {
  it('está bloqueado hasta ganar 3 etapas', () => {
    const id = dailyStageId(Date.now())
    const { highestUnlockedLevelIndex, missionEnergy } = useMetaStore.getState()
    expect(getEntryBlock(id, highestUnlockedLevelIndex, missionEnergy, Date.now())).toEqual({ kind: 'mode' })
    unlockChallenges()
    expect(getEntryBlock(id, highestUnlockedLevelIndex, missionEnergy, Date.now())).toBeNull()
  })

  it('ganar da el premio una vez al día y no toca la campaña', () => {
    unlockChallenges()
    const id = dailyStageId(Date.now())
    const before = useMetaStore.getState()
    const first = grantVictory(id)
    const after = useMetaStore.getState()
    expect(after.currency - before.currency).toBe(DAILY_REWARD.currency)
    expect(first.notes.map(({ key }) => key)).toEqual(['mode.dailyDone', 'mode.board.die'])
    expect(after.modes.dailyDone).toContain(localDateKey(Date.now()))
    expect(after.completedLevelIds).toEqual(before.completedLevelIds)
    expect(after.highestUnlockedLevelIndex).toBe(before.highestUnlockedLevelIndex)

    const again = grantVictory(id)
    expect(again.notes.map(({ key }) => key)).toEqual(['mode.alreadyDone', 'mode.board.die'])
    expect(useMetaStore.getState().currency).toBe(after.currency)
  })

  it('las reglas se aplican al desplegar: una vez por gato y sin cañón', () => {
    unlockChallenges()
    const id = 'modo:reto:test-rules'
    registerModeBuilder('reto', ([key]) =>
      key === 'test-rules' ? { ...LEVELS[0], id, region: 'retos', energyCost: 0, rules: { oncePerCat: true, noCannon: true, fragileBase: true } } : buildDailyStage(key),
    )
    forgetModeStage()
    expect(enterStage(id)).toBe(true)
    const game = useGameStore.getState()
    expect(game.playerBase.maxHp).toBe(1)
    useGameStore.setState({ energy: { ...game.energy, current: 9999 } })
    const catId = useMetaStore.getState().activeTeamCatIds[0] ?? Object.keys(useMetaStore.getState().ownedCats)[0]
    expect(useGameStore.getState().deployUnit(catId)).toBe(true)
    useGameStore.setState({ deployCooldowns: {} })
    expect(useGameStore.getState().deployUnit(catId)).toBe(false)
    useGameStore.setState({ specialCannon: { ...useGameStore.getState().specialCannon, rechargeRemaining: 0 } })
    expect(useGameStore.getState().activateSpecialCannon()).toBe(false)
  })

  it('la pantalla Retos muestra el reto con sus reglas y vuelve al lobby', () => {
    unlockChallenges()
    const onNavigate = vi.fn()
    render(<ChallengesScreen onNavigate={onNavigate} />)
    expect(screen.getByRole('heading', { name: 'Retos' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Reto del día' }))
    expect(screen.getByRole('list', { name: 'Reglas' }).children.length).toBeGreaterThanOrEqual(2)
    fireEvent.click(screen.getByRole('button', { name: /Jugar/ }))
    expect(onNavigate).toHaveBeenCalledWith('Battle')
    expect(useGameStore.getState().levelId).toBe(dailyStageId(Date.now()))
  })
})
