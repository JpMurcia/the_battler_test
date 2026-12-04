import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

// specs/013-escalado-capitulos-sets-tesoros: set de prueba dedicado, decoupled de los valores de producción.
vi.mock('../../src/data/treasureSets', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/data/treasureSets')>()
  return {
    ...actual,
    TREASURE_SETS: [
      {
        id: 'test-set',
        name: 'Set de Prueba',
        treasureIds: ['treasure-a', 'treasure-b'],
        passiveBonus: { type: 'EnergyRegenMultiplier', value: 1.5 },
      },
    ],
  }
})

const { TreasureMenuScreen } = await import('../../src/screens/TreasureMenuScreen')
const { useMetaStore } = await import('../../src/state/useMetaStore')

beforeEach(() => {
  useMetaStore.setState({ obtainedTreasureIds: [], grantedTreasureSetIds: [] })
})

describe('TreasureMenuScreen (specs/018-bibliotecas-consulta US3)', () => {
  it('FR-006: un set con tesoros parciales muestra el conteo correcto', () => {
    useMetaStore.setState({ obtainedTreasureIds: ['treasure-a'] })

    render(<TreasureMenuScreen />)

    expect(screen.getByText('1/2')).toBeInTheDocument()
    expect(screen.getAllByText('Por hallar')).toHaveLength(1)
  })

  it('un set completo muestra la bonificación como otorgada', () => {
    useMetaStore.setState({
      obtainedTreasureIds: ['treasure-a', 'treasure-b'],
      grantedTreasureSetIds: ['test-set'],
    })

    render(<TreasureMenuScreen />)

    expect(screen.getByText('2/2')).toBeInTheDocument()
    expect(screen.getByText(/Bonificación otorgada: \+50 % de energía/)).toBeInTheDocument()
  })

  it('un set sin ningún tesoro obtenido muestra 0/N sin error', () => {
    render(<TreasureMenuScreen />)

    expect(screen.getByText('0/2')).toBeInTheDocument()
  })
})
