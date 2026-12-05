import { describe, expect, it, vi } from 'vitest'
import { CATS } from '../../../src/data/cats'
import { resolveLevel } from '../../../src/data/events'
import { conveyorStageId, CONVEYOR_STAGES, puzzleStageId, PUZZLE_COUNT } from '../../../src/data/modes/minigames'
import { useGameStore } from '../../../src/state/useGameStore'
import { useMetaStore } from '../../../src/state/useMetaStore'

/** specs/074 (FR-003). Juego automático sencillo: en la Cinta, la primera carta; en los Puzles, turno rotatorio. */
function play(id: string, seed: number): boolean {
  let value = seed
  vi.spyOn(Math, 'random').mockImplementation(() => (value = (value * 48271) % 2147483647) / 2147483647)
  const game = useGameStore
  game.getState().startLevel(id)
  const team = resolveLevel(id)!.rules!.fixedTeam!.catIds.map((catId) => CATS.find((cat) => cat.id === catId)!).sort((a, b) => a.cost - b.cost)
  let turn = 0
  while (game.getState().status === 'InProgress' && game.getState().elapsedSeconds < 600) {
    const state = game.getState()
    if (state.conveyor) {
      if (state.conveyor.cards.length) game.getState().deployUnit(state.conveyor.cards[0])
    } else {
      for (let i = 0; i < team.length; i += 1) {
        if (game.getState().deployUnit(team[(turn + i) % team.length].id)) {
          turn = (turn + i + 1) % team.length
          break
        }
      }
    }
    game.getState().tick(0.1)
  }
  vi.restoreAllMocks()
  return game.getState().status === 'Victory'
}

const winnable = (id: string) => [51, 7, 1234].some((seed) => play(id, seed))

describe('specs/074 — los minijuegos se pueden ganar', () => {
  useMetaStore.setState({ recordMissionProgress: () => {} })
  it.each(Array.from({ length: CONVEYOR_STAGES }, (_, i) => i + 1))('cinta %i', (index) => expect(winnable(conveyorStageId(index))).toBe(true), 60_000)
  it.each(Array.from({ length: PUZZLE_COUNT }, (_, i) => i + 1))('puzle %i', (index) => expect(winnable(puzzleStageId(index))).toBe(true), 60_000)
})
