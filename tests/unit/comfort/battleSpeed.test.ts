import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useGameStore } from '../../../src/state/useGameStore'
import { useMetaStore } from '../../../src/state/useMetaStore'

vi.mock('../../../src/db', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../../src/db')>()
  return { ...actual, db: { ...actual.db, settings: { update: vi.fn(() => Promise.resolve(1)) } } }
})

describe('specs/082 — velocidad recordada (FR-005)', () => {
  beforeEach(() => {
    useGameStore.getState().reset()
    useMetaStore.setState({ settings: { musicVolume: 1, sfxVolume: 1, language: 'es' } })
  })

  it('la primera vez empieza en x1', () => {
    useGameStore.getState().startLevel('level-1')
    expect(useGameStore.getState().speedMultiplier).toBe(1)
  })

  it('al elegir x2 se guarda y la siguiente batalla empieza en x2', () => {
    useGameStore.getState().startLevel('level-1')
    useGameStore.getState().setSpeedMultiplier(2)
    expect(useMetaStore.getState().settings.battleSpeed).toBe(2)

    useGameStore.getState().reset()
    useGameStore.getState().startLevel('level-1')
    expect(useGameStore.getState().speedMultiplier).toBe(2)
  })
})
