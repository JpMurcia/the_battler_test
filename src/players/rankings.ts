import { FIRST_PLAYER_ID, readRegistry } from './playerRegistry'

/**
 * specs/070. Récords de Arena y Supervivencia de todos los jugadores del dispositivo. Cada jugador tiene su
 * propia base Dexie, así que la tabla compartida va en `localStorage`, como la lista de jugadores (065).
 */
export const RANKINGS_KEY = 'battle-cats-web:rankings'

export type Board = 'arena' | 'survival'

interface RankingData {
  /** Por semana (`YYYY-MM-DD` del lunes): jugador → puntos. */
  arena: Record<string, Record<string, number>>
  /** Jugador → segundos aguantados. */
  survival: Record<string, number>
}

const read = (): RankingData => {
  try {
    const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(RANKINGS_KEY)
    const data = raw ? (JSON.parse(raw) as Partial<RankingData>) : {}
    return { arena: data.arena ?? {}, survival: data.survival ?? {} }
  } catch {
    return { arena: {}, survival: {} }
  }
}

const write = (data: RankingData) => {
  try {
    localStorage.setItem(RANKINGS_KEY, JSON.stringify(data))
  } catch {
    // Sin almacenamiento, el récord sigue en la partida del jugador.
  }
}

const me = () => readRegistry().currentId ?? FIRST_PLAYER_ID

/** Guarda el récord si mejora. Solo se conservan las 4 últimas semanas de Arena. */
export function submitScore(board: Board, score: number, weekKey = ''): void {
  const data = read()
  if (board === 'arena') {
    const week = data.arena[weekKey] ?? {}
    if ((week[me()] ?? 0) >= score) return
    data.arena = Object.fromEntries(Object.entries({ ...data.arena, [weekKey]: { ...week, [me()]: score } }).sort(([a], [b]) => b.localeCompare(a)).slice(0, 4))
  } else {
    if ((data.survival[me()] ?? 0) >= score) return
    data.survival = { ...data.survival, [me()]: score }
  }
  write(data)
}

export interface RankingRow {
  playerId: string
  name: string
  avatarCatId: string
  score: number
  isMe: boolean
}

/** Jugadores del dispositivo con récord, de mayor a menor. */
export function readRanking(board: Board, weekKey = ''): RankingRow[] {
  const data = read()
  const scores = board === 'arena' ? (data.arena[weekKey] ?? {}) : data.survival
  const registry = readRegistry()
  const current = me()
  const players = registry.players.length ? registry.players : [{ id: FIRST_PLAYER_ID, name: '—', avatarCatId: 'basic-cat' }]
  return players
    .filter(({ id }) => (scores[id] ?? 0) > 0)
    .map(({ id, name, avatarCatId }) => ({ playerId: id, name, avatarCatId, score: scores[id], isMe: id === current }))
    .sort((a, b) => b.score - a.score)
}
