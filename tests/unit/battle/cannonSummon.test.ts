import { describe, expect, it } from 'vitest'
import { useGameStore } from '../../../src/state/useGameStore'

describe('specs/038 — el cañón también deja invocar', () => {
  it('un Calabazón muerto por el cañón deja una Calabacita', () => {
    const game = useGameStore.getState()
    game.startLevel('evento-noche-de-faroles-fase-especial', false, {})
    for (let i = 0; i < 120; i++) useGameStore.getState().tick(0.05)
    expect(useGameStore.getState().units.map((unit) => unit.catId)).toContain('enemy-calabazon')
    useGameStore.setState((state) => ({ specialCannon: { ...state.specialCannon, rechargeRemaining: 0, areaRadius: 9999, damage: 99999 } }))

    useGameStore.getState().activateSpecialCannon()

    const ids = useGameStore.getState().units.map((unit) => unit.catId)
    expect(ids).toContain('enemy-calabacita')
    expect(ids).not.toContain('enemy-calabazon')
  })
})
