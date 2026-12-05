import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../../src/game/BattleStage', () => ({ BattleStage: () => null }))

const { BattleScreen } = await import('../../../src/screens/BattleScreen')
const { useGameStore } = await import('../../../src/state/useGameStore')
const { useMetaStore } = await import('../../../src/state/useMetaStore')
const { CATS, getEffectiveCatStats } = await import('../../../src/data/cats')
const { getBattleCatLoadout } = await import('../../../src/state/battleCatStats')

beforeEach(() => {
  vi.useFakeTimers()
  useGameStore.setState({
    status: 'InProgress',
    levelId: null,
    rules: undefined,
    energy: { current: 999, max: 999, regenPerSecond: 0 },
    deployCooldowns: {},
    paused: false,
    units: [],
  })
  useMetaStore.setState({
    settings: { musicVolume: 1, sfxVolume: 1, language: 'es', tutorial: { done: [], battleTipsSeen: true } },
    ownedCats: {
      'basic-cat': { level: 5, experienceInvested: 0, evolutionStage: 'Base' },
      'frost-cat': { level: 1, experienceInvested: 0, evolutionStage: 'Base' },
    },
    activeTeamCatIds: [],
    ototoBuildings: {},
  })
})

afterEach(() => vi.useRealTimers())

const hold = (name: RegExp) => {
  const card = screen.getByRole('button', { name })
  fireEvent.pointerDown(card)
  act(() => vi.advanceTimersByTime(500))
  fireEvent.pointerUp(card)
  fireEvent.click(card)
}

describe('specs/076: ficha al mantener pulsado un gato', () => {
  it('es breve: tipo de ataque y contra quién es fuerte, sin cifras ni despliegue', () => {
    render(<BattleScreen onNavigate={() => {}} />)
    hold(/Gato Básico/)

    const card = screen.getByRole('status', { name: 'Gato Básico' })
    expect(within(card).getByText(/Un objetivo/)).toBeInTheDocument()
    expect(within(card).getByText('Fuerte contra')).toBeInTheDocument()
    expect(within(card).queryByText('HP')).not.toBeInTheDocument()
    expect(useGameStore.getState().units).toHaveLength(0)
  })

  it('lista el efecto que aplica el gato', () => {
    render(<BattleScreen onNavigate={() => {}} />)
    hold(/Gato Escarcha/)

    const card = screen.getByRole('status', { name: 'Gato Escarcha' })
    expect(within(card).getByText(/Congelar/)).toBeInTheDocument()
  })

  it('las cifras de la ficha son las mismas con las que sale el gato', () => {
    const cat = CATS.find((candidate) => candidate.id === 'basic-cat')!
    const loadout = getBattleCatLoadout(cat, undefined)
    expect(loadout.level).toBeGreaterThanOrEqual(1)
    expect(loadout.hp).toBeCloseTo(getEffectiveCatStats(cat, 'Base', loadout.level).hp)

    useGameStore.getState().deployUnit('basic-cat')
    expect(useGameStore.getState().units[0].maxHp).toBeCloseTo(loadout.hp)
  })
})
