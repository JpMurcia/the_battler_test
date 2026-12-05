import type { Reward } from './rewardsCalendar'

/** specs/074 (Tablero). Cada victoria da un dado; tirar avanza por 20 casillas con premio. Pasar por la salida da un bono. */
export const BOARD_MAX_DICE = 10
export const LAP_REWARD: Reward = { gachaCurrency: 50 }

export type BoardCell = { kind: 'start' } | { kind: 'reward'; reward: Reward } | { kind: 'die' }

export const BOARD: BoardCell[] = [
  { kind: 'start' },
  { kind: 'reward', reward: { currency: 200 } },
  { kind: 'reward', reward: { currency: 300 } },
  { kind: 'reward', reward: { items: { 'speed-boost': 1 } } },
  { kind: 'die' },
  { kind: 'reward', reward: { currency: 400 } },
  { kind: 'reward', reward: { np: 1 } },
  { kind: 'reward', reward: { currency: 300 } },
  { kind: 'reward', reward: { gachaCurrency: 20 } },
  { kind: 'reward', reward: { items: { 'extra-energy': 1 } } },
  { kind: 'reward', reward: { currency: 600 } },
  { kind: 'die' },
  { kind: 'reward', reward: { currency: 300 } },
  { kind: 'reward', reward: { items: { 'treasure-radar': 1 } } },
  { kind: 'reward', reward: { np: 2 } },
  { kind: 'reward', reward: { currency: 500 } },
  { kind: 'reward', reward: { gachaCurrency: 30 } },
  { kind: 'die' },
  { kind: 'reward', reward: { currency: 800 } },
  { kind: 'reward', reward: { np: 1 } },
]

export interface RollResult {
  steps: number
  position: number
  lapped: boolean
  cell: BoardCell
}

/** Tirada pura: `random` en [0, 1). */
export function rollBoard(position: number, random: number): RollResult {
  const steps = 1 + Math.floor(random * 6)
  const next = (position + steps) % BOARD.length
  return { steps, position: next, lapped: position + steps >= BOARD.length, cell: BOARD[next] }
}
