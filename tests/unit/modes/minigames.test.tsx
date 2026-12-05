import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db, ensureDefaultProfile } from '../../../src/db'
import { LEVELS } from '../../../src/data/levels'
import { BOARD, BOARD_MAX_DICE, rollBoard } from '../../../src/data/modes/board'
import { conveyorStageId, CONVEYOR_REWARD, puzzleStageId, puzzleStars } from '../../../src/data/modes/minigames'
import { grantVictory } from '../../../src/state/battleRewards'
import { rollDie } from '../../../src/state/boardActions'
import { isModeLocked } from '../../../src/state/modeHandlers'
import { enterStage } from '../../../src/state/stageEntry'
import { useGameStore } from '../../../src/state/useGameStore'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { ChallengesScreen } from '../../../src/screens/challenges/ChallengesScreen'

const end = (ratio: number) => ({ elapsedSeconds: 60, playerBase: { hp: ratio * 1000, maxHp: 1000 } })

beforeEach(async () => {
  await db.delete()
  await db.open()
  await ensureDefaultProfile()
  await useMetaStore.getState().hydrate()
  useMetaStore.setState({ completedLevelIds: LEVELS.slice(0, 3).map(({ id }) => id) })
})

describe('specs/074 — Cinta', () => {
  it('etapas en orden; la primera vez paga', () => {
    expect(isModeLocked(conveyorStageId(2))).toBe(true)
    const before = useMetaStore.getState().currency
    grantVictory(conveyorStageId(1))
    expect(useMetaStore.getState().currency - before).toBe(CONVEYOR_REWARD.currency)
    expect(isModeLocked(conveyorStageId(2))).toBe(false)
  })

  it('en batalla se despliega gratis desde la cinta', () => {
    expect(enterStage(conveyorStageId(1))).toBe(true)
    const [card] = useGameStore.getState().conveyor!.cards
    useGameStore.setState({ energy: { ...useGameStore.getState().energy, current: 0 } })
    expect(useGameStore.getState().deployUnit(card)).toBe(true)
    expect(useGameStore.getState().conveyor!.cards).toHaveLength(0)
    for (let i = 0; i < 40; i += 1) useGameStore.getState().tick(0.1)
    expect(useGameStore.getState().conveyor!.cards).toHaveLength(1)
  })
})

describe('specs/074 — Puzles', () => {
  it('estrellas por vida de base; mejorar paga la diferencia', () => {
    expect([puzzleStars(1), puzzleStars(0.6), puzzleStars(0.1)]).toEqual([3, 2, 1])
    expect(isModeLocked(puzzleStageId(2))).toBe(true)
    const before = useMetaStore.getState().currency
    grantVictory(puzzleStageId(1), end(0.6))
    grantVictory(puzzleStageId(1), end(1))
    expect(useMetaStore.getState().currency - before).toBe(300)
    expect(useMetaStore.getState().modes.puzzleStars[puzzleStageId(1)]).toBe(3)
    expect(isModeLocked(puzzleStageId(2))).toBe(false)
  })
})

describe('specs/074 — Tablero', () => {
  it('tiradas puras: avanza, da la vuelta', () => {
    expect(rollBoard(0, 0)).toMatchObject({ steps: 1, position: 1, lapped: false })
    expect(rollBoard(BOARD.length - 1, 0.99)).toMatchObject({ steps: 6, position: 5, lapped: true })
  })

  it('cada victoria da un dado (máx. 10) y tirar gasta uno', () => {
    for (let i = 0; i < 12; i += 1) grantVictory(LEVELS[0].id)
    expect(useMetaStore.getState().modes.board.dice).toBe(BOARD_MAX_DICE)
    const result = rollDie(0)!
    expect(result.position).toBe(1)
    expect(useMetaStore.getState().modes.board.dice).toBe(BOARD_MAX_DICE - 1)
  })

  it('el apartado tira el dado', () => {
    useMetaStore.getState().updateModes({ board: { dice: 1, position: 0, laps: 0 } })
    render(<ChallengesScreen onNavigate={vi.fn()} />)
    fireEvent.click(screen.getByRole('tab', { name: 'Tablero' }))
    fireEvent.click(screen.getByRole('button', { name: /Tirar dado/ }))
    expect(screen.getByRole('status')).toHaveTextContent('Sacaste')
    expect(screen.getByRole('button', { name: /Tirar dado/ })).toBeDisabled()
  })
})
