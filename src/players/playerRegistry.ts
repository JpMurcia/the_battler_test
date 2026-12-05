/**
 * specs/065 (FR-001). Jugadores de este dispositivo: nombre, avatar y qué base de Dexie es su partida.
 * El índice va en `localStorage` porque hay que leerlo de forma síncrona antes de abrir la base (Constitución § V:
 * el progreso sigue en Dexie, una base por jugador). Sin servidor ni contraseña.
 */
export const PLAYERS_KEY = 'battle-cats-web:players'
export const MAX_PLAYERS = 4
export const NAME_MIN = 2
export const NAME_MAX = 16
/** El primer jugador conserva la base de siempre: la partida anterior a esta spec pasa a ser suya. */
export const FIRST_PLAYER_ID = 'p1'
export const BASE_DB_NAME = 'BattleCatsDB'

/** Avatares a elegir: gatos del juego (sin arte nuevo). */
export const AVATAR_CAT_IDS = ['basic-cat', 'tank-cat', 'speed-cat', 'heavy-cat', 'solar-cat', 'frost-cat'] as const

export interface PlayerEntry {
  id: string
  name: string
  avatarCatId: string
  createdAt: number
  lastPlayedAt: number
  /** Rango visto la última vez que jugó: para la lista, sin abrir su base. */
  rank: number
}

export interface PlayerRegistry {
  currentId: string | null
  players: PlayerEntry[]
}

export interface FlagStore {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

function defaultStore(): FlagStore | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

const EMPTY: PlayerRegistry = { currentId: null, players: [] }

const isEntry = (value: unknown): value is PlayerEntry => {
  if (typeof value !== 'object' || value === null) return false
  const entry = value as Record<string, unknown>
  return typeof entry.id === 'string' && typeof entry.name === 'string' && typeof entry.avatarCatId === 'string'
}

/** Nunca lanza: datos ausentes o dañados equivalen a «sin jugadores». */
export function readRegistry(store: FlagStore | null = defaultStore()): PlayerRegistry {
  try {
    const raw = store?.getItem(PLAYERS_KEY)
    if (!raw) return EMPTY
    const data = JSON.parse(raw) as Partial<PlayerRegistry>
    const players = Array.isArray(data.players)
      ? data.players.filter(isEntry).map((p) => ({ ...p, createdAt: Number(p.createdAt) || 0, lastPlayedAt: Number(p.lastPlayedAt) || 0, rank: Number(p.rank) || 1 }))
      : []
    const currentId = players.some(({ id }) => id === data.currentId) ? (data.currentId as string) : null
    return { currentId, players }
  } catch {
    return EMPTY
  }
}

function writeRegistry(registry: PlayerRegistry, store: FlagStore | null): void {
  try {
    store?.setItem(PLAYERS_KEY, JSON.stringify(registry))
  } catch {
    // Sin almacenamiento usable el jugador sigue en la base de siempre.
  }
}

export const dbNameFor = (playerId: string | null): string => (!playerId || playerId === FIRST_PLAYER_ID ? BASE_DB_NAME : `${BASE_DB_NAME}-${playerId}`)

/** Base que abre `src/db` al cargar. */
export const currentDbName = (store: FlagStore | null = defaultStore()): string => dbNameFor(readRegistry(store).currentId)

export const currentPlayer = (registry: PlayerRegistry): PlayerEntry | undefined => registry.players.find(({ id }) => id === registry.currentId)

export const normalizeName = (name: string) => name.replace(/\s+/g, ' ').trim()
export const isValidName = (name: string) => {
  const clean = normalizeName(name)
  return clean.length >= NAME_MIN && clean.length <= NAME_MAX
}

export type CreateResult = { ok: true; player: PlayerEntry; needsReload: boolean } | { ok: false; reason: 'name' | 'full' }

/**
 * Crea un jugador y lo hace el actual. El primero usa la base ya abierta (no hace falta recargar);
 * los siguientes estrenan base y la página se recarga para abrirla.
 */
export function createPlayer(name: string, avatarCatId: string, rank = 1, nowMs = Date.now(), store: FlagStore | null = defaultStore()): CreateResult {
  if (!isValidName(name)) return { ok: false, reason: 'name' }
  const registry = readRegistry(store)
  if (registry.players.length >= MAX_PLAYERS) return { ok: false, reason: 'full' }
  const first = registry.players.length === 0
  const id = first ? FIRST_PLAYER_ID : `p${nowMs.toString(36)}`
  const player: PlayerEntry = { id, name: normalizeName(name), avatarCatId, createdAt: nowMs, lastPlayedAt: nowMs, rank: first ? rank : 1 }
  writeRegistry({ currentId: id, players: [...registry.players, player] }, store)
  // Sin jugador actual se estaba usando la base de siempre: sigue siéndolo solo si el nuevo es el primero.
  return { ok: true, player, needsReload: dbNameFor(id) !== dbNameFor(registry.currentId) }
}

export function updatePlayer(id: string, partial: Partial<Pick<PlayerEntry, 'name' | 'avatarCatId' | 'lastPlayedAt' | 'rank'>>, store: FlagStore | null = defaultStore()): boolean {
  if (partial.name !== undefined && !isValidName(partial.name)) return false
  const registry = readRegistry(store)
  if (!registry.players.some((p) => p.id === id)) return false
  const name = partial.name === undefined ? {} : { name: normalizeName(partial.name) }
  writeRegistry({ ...registry, players: registry.players.map((p) => (p.id === id ? { ...p, ...partial, ...name } : p)) }, store)
  return true
}

/** Hace actual a otro jugador. Devuelve si hay que recargar (cambia la base). */
export function switchPlayer(id: string, store: FlagStore | null = defaultStore()): boolean {
  const registry = readRegistry(store)
  if (!registry.players.some((p) => p.id === id) || registry.currentId === id) return false
  writeRegistry({ ...registry, currentId: id }, store)
  return dbNameFor(id) !== dbNameFor(registry.currentId)
}
