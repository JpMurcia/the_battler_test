import { describe, expect, it } from 'vitest'
import {
  BASE_DB_NAME,
  createPlayer,
  currentDbName,
  currentPlayer,
  FIRST_PLAYER_ID,
  MAX_PLAYERS,
  PLAYERS_KEY,
  readRegistry,
  switchPlayer,
  updatePlayer,
  type FlagStore,
} from '../../../src/players/playerRegistry'

const memory = (initial: Record<string, string> = {}): FlagStore => {
  const data = { ...initial }
  return { getItem: (key) => data[key] ?? null, setItem: (key, value) => void (data[key] = value) }
}

describe('specs/065 — jugadores del dispositivo', () => {
  it('sin jugadores se usa la base de siempre', () => {
    const store = memory()
    expect(readRegistry(store)).toEqual({ currentId: null, players: [] })
    expect(currentDbName(store)).toBe(BASE_DB_NAME)
  })

  it('el primer jugador se queda la partida existente: misma base, sin recargar', () => {
    const store = memory()
    const result = createPlayer('  Juan   Pa ', 'tank-cat', 12, 1000, store)
    expect(result).toMatchObject({ ok: true, needsReload: false, player: { id: FIRST_PLAYER_ID, name: 'Juan Pa', avatarCatId: 'tank-cat', rank: 12 } })
    expect(currentDbName(store)).toBe(BASE_DB_NAME)
    expect(currentPlayer(readRegistry(store))?.name).toBe('Juan Pa')
  })

  it('los siguientes estrenan base propia y piden recargar', () => {
    const store = memory()
    createPlayer('Uno', 'basic-cat', 5, 1000, store)
    const second = createPlayer('Dos', 'basic-cat', 5, 2000, store)
    expect(second).toMatchObject({ ok: true, needsReload: true, player: { rank: 1 } })
    expect(currentDbName(store)).toBe(`${BASE_DB_NAME}-p${(2000).toString(36)}`)
    expect(switchPlayer(FIRST_PLAYER_ID, store)).toBe(true)
    expect(currentDbName(store)).toBe(BASE_DB_NAME)
    expect(switchPlayer(FIRST_PLAYER_ID, store)).toBe(false)
  })

  it('valida el nombre y el máximo de jugadores', () => {
    const store = memory()
    expect(createPlayer('A', 'basic-cat', 1, 1, store)).toEqual({ ok: false, reason: 'name' })
    expect(createPlayer('x'.repeat(17), 'basic-cat', 1, 1, store)).toEqual({ ok: false, reason: 'name' })
    for (let i = 0; i < MAX_PLAYERS; i += 1) expect(createPlayer(`Jugador ${i}`, 'basic-cat', 1, i + 1, store).ok).toBe(true)
    expect(createPlayer('Quinto', 'basic-cat', 1, 99, store)).toEqual({ ok: false, reason: 'full' })
  })

  it('renombra y guarda el rango visto', () => {
    const store = memory()
    createPlayer('Uno', 'basic-cat', 1, 1, store)
    expect(updatePlayer(FIRST_PLAYER_ID, { name: 'X' }, store)).toBe(false)
    expect(updatePlayer(FIRST_PLAYER_ID, { name: 'Nuevo', rank: 9 }, store)).toBe(true)
    expect(readRegistry(store).players[0]).toMatchObject({ name: 'Nuevo', rank: 9 })
  })

  it('datos dañados equivalen a «sin jugadores»', () => {
    expect(readRegistry(memory({ [PLAYERS_KEY]: '{no json' }))).toEqual({ currentId: null, players: [] })
    expect(readRegistry(memory({ [PLAYERS_KEY]: JSON.stringify({ currentId: 'zz', players: [{ id: 'p1' }] }) }))).toEqual({ currentId: null, players: [] })
  })
})
