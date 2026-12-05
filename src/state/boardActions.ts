import { LAP_REWARD, rollBoard, type RollResult } from '../data/modes/board'
import { useMetaStore } from './useMetaStore'

/** specs/074. Gasta un dado, avanza y cobra la casilla (y el bono de vuelta). `null` sin dados. */
export function rollDie(random = Math.random()): RollResult | null {
  const meta = useMetaStore.getState()
  const { board } = meta.modes
  if (board.dice <= 0) return null
  const result = rollBoard(board.position, random)
  if (result.lapped) meta.grantRewards(LAP_REWARD)
  let dice = board.dice - 1
  if (result.cell.kind === 'reward') meta.grantRewards(result.cell.reward)
  if (result.cell.kind === 'die') dice += 1
  meta.updateModes({ board: { dice, position: result.position, laps: board.laps + (result.lapped ? 1 : 0) } })
  return result
}
