import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LEVELS } from '../../../src/data/levels'
import { getMissionEnergyCost } from '../../../src/data/missionEnergyCost'
import { getMapCanvasSize } from '../../../src/screens/map/mapModel'
import { ResultScreen } from '../../../src/screens/ResultScreen'
import { grantVictory } from '../../../src/state/battleRewards'
import { enterStage, getEntryBlock, getNextLevelId } from '../../../src/state/stageEntry'
import { useGameStore } from '../../../src/state/useGameStore'
import { useMetaStore } from '../../../src/state/useMetaStore'

const [first, second] = LEVELS
const energy = (current: number, regenPerSecond = 0) => ({ current, max: 100, regenPerSecond, lastUpdatedAt: Date.now() })

beforeEach(() => {
  useGameStore.getState().reset()
  useMetaStore.setState({ highestUnlockedLevelIndex: 0, completedLevelIds: [], obtainedTreasureIds: [], ownedCats: {}, missionEnergy: energy(100), pendingTreasureRadar: false })
})

describe('entrada a etapas (specs/049 FR-014, FR-026)', () => {
  it('distingue bloqueada, sin energía (con espera) y libre', () => {
    expect(getEntryBlock(second.id, 0, energy(100), 0)).toEqual({ kind: 'locked', previousName: first.name })
    const cost = getMissionEnergyCost(first.id, 0) // misma hora que getEntryBlock (specs/062)
    expect(getEntryBlock(first.id, 0, energy(cost - 5, 0.5), 0)).toEqual({ kind: 'energy', missing: 5, waitSeconds: 10 })
    expect(getEntryBlock(first.id, 0, energy(cost), 0)).toBeNull()
  })

  it('entrar cobra una vez y una etapa bloqueada no cobra', () => {
    expect(enterStage(second.id)).toBe(false)
    expect(useMetaStore.getState().missionEnergy.current).toBe(100)
    expect(enterStage(first.id)).toBe(true)
    expect(useMetaStore.getState().missionEnergy.current).toBe(100 - getMissionEnergyCost(first.id))
  })

  it('la última etapa no tiene siguiente', () => {
    expect(getNextLevelId(first.id)).toBe(second.id)
    expect(getNextLevelId(LEVELS[LEVELS.length - 1].id)).toBeNull()
  })
})

describe('mapa', () => {
  it('reserva sitio para que ningún par de nodos se toque', () => {
    for (const region of new Set(LEVELS.map((level) => level.region))) {
      const points = LEVELS.filter((level) => level.region === region).map((level) => level.mapPosition)
      const { width, height } = getMapCanvasSize(points)
      points.forEach((a, i) =>
        points.slice(i + 1).forEach((b) => {
          const distance = Math.hypot(((a.x - b.x) / 100) * width, ((a.y - b.y) / 100) * height)
          expect(distance).toBeGreaterThanOrEqual(50)
        }),
      )
    }
  })
})

describe('resultado (specs/049 US5)', () => {
  it('el resumen es exactamente lo otorgado y repetir no repite tesoro', () => {
    const before = useMetaStore.getState().currency
    const summary = grantVictory(first.id)
    expect(useMetaStore.getState().currency - before).toBe(summary.coins)
    expect(summary.treasureIds).toEqual(first.treasureId ? [first.treasureId] : [])
    expect(grantVictory(first.id).treasureIds).toEqual([])
  })

  it('repetir una etapa superada no desbloquea otra de más ni retrocede el progreso', () => {
    grantVictory(first.id)
    grantVictory(first.id)
    expect(useMetaStore.getState().highestUnlockedLevelIndex).toBe(1)
    grantVictory(second.id)
    expect(useMetaStore.getState().highestUnlockedLevelIndex).toBe(2)
    grantVictory(first.id)
    expect(useMetaStore.getState().highestUnlockedLevelIndex).toBe(2)
  })

  const open = (status: 'Victory' | 'Defeat') => {
    useGameStore.setState({ status, levelId: first.id, battleSummary: status === 'Victory' ? { coins: 77, treasureIds: [], catIds: [], items: [], arcIds: [], treasureSetIds: [], credits: 0, np: 0, notes: [] } : null })
    const onNavigate = vi.fn()
    render(<ResultScreen onNavigate={onNavigate} />)
    return onNavigate
  }

  it('victoria: botín y siguiente etapa, sin doble cobro', () => {
    useMetaStore.setState({ highestUnlockedLevelIndex: 1 })
    const onNavigate = open('Victory')
    expect(screen.getByText(/\+77/)).toBeInTheDocument()
    const next = screen.getByRole('button', { name: /Siguiente/ })
    fireEvent.click(next)
    fireEvent.click(next)
    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(useGameStore.getState().levelId).toBe(second.id)
    expect(useMetaStore.getState().missionEnergy.current).toBe(100 - getMissionEnergyCost(second.id))
  })

  it('derrota: reintentar sin energía queda bloqueado con motivo y mejorar abre el panel', () => {
    act(() => useMetaStore.setState({ missionEnergy: energy(0) }))
    open('Defeat')
    expect(screen.getByRole('button', { name: /Reintentar/ })).toHaveAttribute('aria-disabled', 'true') // specs/082: sin energía explica el motivo al tocarlo
    expect(screen.getByText(/Falta energía/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Mejorar equipo' }))
    expect(screen.getByRole('dialog', { name: 'Mejorar equipo' })).toBeInTheDocument()
  })
})
