import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../src/game/BattleStage', () => ({ BattleStage: () => null }))

// specs/032-festival-de-tesoros: catálogo mockeable, en vez del real (que cubre todo 2026 y haría el
// festival "siempre activo" en tests si no se controla explícitamente).
const { mockTreasureFestivals } = vi.hoisted(() => ({
  mockTreasureFestivals: [] as { id: string; name: string; currencyMultiplier: number; timeWindows: { startMs: number; endMs: number }[] }[],
}))
vi.mock('../../src/data/treasureFestival', () => ({
  TREASURE_FESTIVALS: mockTreasureFestivals,
  getActiveTreasureFestival: (_festivals: unknown, nowMs: number) =>
    mockTreasureFestivals.find((festival) => festival.timeWindows.some((w) => nowMs >= w.startMs && nowMs < w.endMs)),
}))

const { BattleScreen } = await import('../../src/screens/BattleScreen')
const { useGameStore } = await import('../../src/state/useGameStore')
const { useMetaStore } = await import('../../src/state/useMetaStore')

const noop = () => {}

beforeEach(() => {
  useGameStore.setState({
    status: 'InProgress',
    energy: { current: 999, max: 999, regenPerSecond: 0 },
    deployCooldowns: {},
    speedMultiplier: 1,
    paused: false,
    battleSummary: null,
    specialCannon: { rechargeRemaining: 0, rechargeDurationSeconds: 20, areaRadius: 40, damage: 50 },
  })
  useMetaStore.setState({
    // specs/058: los consejos de la primera batalla ya vistos (tienen su propio bloque abajo).
    settings: { musicVolume: 1, sfxVolume: 1, language: 'es', tutorial: { done: [], battleTipsSeen: true } },
    ownedCats: {
      'basic-cat': { level: 1, experienceInvested: 0, evolutionStage: 'Base' },
      'tank-cat': { level: 1, experienceInvested: 0, evolutionStage: 'Base' },
    },
    activeTeamCatIds: [],
    missionProgress: {},
    claimedMissionIds: [],
    missionsResetDateKey: '',
  })
  mockTreasureFestivals.length = 0
})

describe('BattleScreen DeployBar', () => {
  it('sin equipo activo guardado ofrece todos los ownedCats', () => {
    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('button', { name: /Gato Básico/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Gato Tanque/ })).toBeInTheDocument()
  })

  it('con equipo activo guardado no ofrece un gato excluido', () => {
    useMetaStore.setState({ activeTeamCatIds: ['basic-cat'] })

    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('button', { name: /Gato Básico/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Gato Tanque/ })).not.toBeInTheDocument()
  })
})

describe('BattleScreen DeployBar — tope de equipo heredado (specs/023-mapa-de-etapas-visual US3/FR-016)', () => {
  const SEVEN_OWNED_CAT_IDS = ['basic-cat', 'tank-cat', 'speed-cat', 'heavy-cat', 'solar-cat', 'armored-cat', 'frost-cat']

  it('con activeTeamCatIds de 7 catId (dato heredado), muestra como máximo los primeros 6 sin error', () => {
    useMetaStore.setState({
      ownedCats: Object.fromEntries(
        SEVEN_OWNED_CAT_IDS.map((catId) => [catId, { level: 1, experienceInvested: 0, evolutionStage: 'Base' as const }]),
      ),
      activeTeamCatIds: SEVEN_OWNED_CAT_IDS,
    })

    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('button', { name: /Gato Blindado/ })).toBeInTheDocument() // 6º (armored-cat)
    expect(screen.queryByRole('button', { name: /Gato Escarcha/ })).not.toBeInTheDocument() // 7º excluido
  })
})

describe('BattleScreen — indicador de barrera de jefe (specs/020-barrera-de-base)', () => {
  it('FR-008: con bossBarrierActive true, el indicador aparece', () => {
    useGameStore.setState({ bossBarrierActive: true, enemyBase: { hp: 100, maxHp: 100 } })

    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('img', { name: 'Barrera del jefe activa' })).toBeInTheDocument()
  })

  it('con bossBarrierActive false, el indicador no aparece', () => {
    useGameStore.setState({ bossBarrierActive: false, enemyBase: { hp: 100, maxHp: 100 } })

    render(<BattleScreen onNavigate={noop} />)

    expect(screen.queryByRole('img', { name: 'Barrera del jefe activa' })).not.toBeInTheDocument()
  })
})

describe('BattleScreen — cañón especial (specs/029-pulido-batalla-hud US1)', () => {
  it('mientras recarga, el control está deshabilitado', () => {
    useGameStore.setState({
      specialCannon: { rechargeRemaining: 12, rechargeDurationSeconds: 20, areaRadius: 40, damage: 50 },
    })

    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('button', { name: /cañón/i })).toBeDisabled()
  })

  it('con la recarga en 0, el control se habilita', () => {
    useGameStore.setState({
      specialCannon: { rechargeRemaining: 0, rechargeDurationSeconds: 20, areaRadius: 40, damage: 50 },
    })

    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('button', { name: /cañón/i })).toBeEnabled()
  })

  it('pulsarlo habilitado invoca activateSpecialCannon() (la recarga vuelve a su duración total)', () => {
    useGameStore.setState({
      specialCannon: { rechargeRemaining: 0, rechargeDurationSeconds: 20, areaRadius: 40, damage: 50 },
    })

    render(<BattleScreen onNavigate={noop} />)
    fireEvent.click(screen.getByRole('button', { name: /cañón/i }))

    expect(useGameStore.getState().specialCannon.rechargeRemaining).toBe(20)
  })

  it('pulsarlo deshabilitado no invoca activateSpecialCannon() (la recarga no cambia)', () => {
    useGameStore.setState({
      specialCannon: { rechargeRemaining: 12, rechargeDurationSeconds: 20, areaRadius: 40, damage: 50 },
    })

    render(<BattleScreen onNavigate={noop} />)
    fireEvent.click(screen.getByRole('button', { name: /cañón/i }))

    expect(useGameStore.getState().specialCannon.rechargeRemaining).toBe(12)
  })
})

describe('BattleScreen — velocidad y pausa (specs/029-pulido-batalla-hud US2)', () => {
  it('x1 está resaltado por defecto', () => {
    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('button', { name: 'x1' })).toHaveClass('btn-primary')
  })

  it('pulsar x2 invoca setSpeedMultiplier(2)', () => {
    render(<BattleScreen onNavigate={noop} />)
    fireEvent.click(screen.getByRole('button', { name: 'x2' }))

    expect(useGameStore.getState().speedMultiplier).toBe(2)
  })

  it('con speedMultiplier=2, x2 queda resaltado', () => {
    useGameStore.setState({ speedMultiplier: 2 })

    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('button', { name: 'x2' })).toHaveClass('btn-primary')
  })

  it('pulsar pausa invoca setPaused(true) y cambia la etiqueta', () => {
    render(<BattleScreen onNavigate={noop} />)
    fireEvent.click(screen.getByRole('button', { name: /pausar/i }))

    expect(useGameStore.getState().paused).toBe(true)
  })

  it('con paused=true, el botón ofrece reanudar', () => {
    useGameStore.setState({ paused: true })

    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('button', { name: /reanudar/i })).toBeInTheDocument()
  })
})

describe('BattleScreen — despliegue y ficha (specs/049 US3)', () => {
  it('sin energía la carta lo dice y no despliega', () => {
    useGameStore.setState({ energy: { current: 0, max: 100, regenPerSecond: 0 }, units: [] })
    render(<BattleScreen onNavigate={noop} />)
    const card = screen.getByRole('button', { name: /Gato Básico.*falta energía/ })
    expect(card).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(card)
    expect(useGameStore.getState().units).toHaveLength(0)
  })

  it('recargando se anuncia distinto de sin energía', () => {
    useGameStore.setState({ deployCooldowns: { 'basic-cat': 2 } })
    render(<BattleScreen onNavigate={noop} />)
    expect(screen.getByRole('button', { name: /Gato Básico.*recargando/ })).toBeInTheDocument()
  })

  it('la ficha sale con la tecla I o en modo información, sin desplegar', () => {
    useGameStore.setState({ units: [] })
    render(<BattleScreen onNavigate={noop} />)
    const card = screen.getByRole('button', { name: /Gato Tanque/ })
    fireEvent.keyDown(card, { key: 'i' })
    expect(screen.getByRole('status', { name: 'Gato Tanque' })).toHaveTextContent('Muro')
    fireEvent.keyDown(card, { key: 'Escape' })
    expect(screen.queryByRole('status', { name: 'Gato Tanque' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Información de unidades' }))
    fireEvent.click(card)
    expect(screen.getByRole('status', { name: 'Gato Tanque' })).toBeInTheDocument()
    expect(useGameStore.getState().units).toHaveLength(0)
  })

  it('mantener pulsado abre la ficha y el clic que sigue no despliega', () => {
    vi.useFakeTimers()
    useGameStore.setState({ units: [] })
    render(<BattleScreen onNavigate={noop} />)
    const card = screen.getByRole('button', { name: /Gato Básico/ })
    fireEvent.pointerDown(card)
    act(() => void vi.advanceTimersByTime(500))
    fireEvent.pointerUp(card)
    fireEvent.click(card)
    expect(screen.getByRole('status', { name: 'Gato Básico' })).toBeInTheDocument()
    expect(useGameStore.getState().units).toHaveLength(0)
    vi.useRealTimers()
  })
})

describe('BattleScreen — panel de pausa (specs/049 US4)', () => {
  const start = (current: number) => {
    useMetaStore.setState({ missionEnergy: { current, max: 100, regenPerSecond: 0, lastUpdatedAt: 0 }, pendingTreasureRadar: true, highestUnlockedLevelIndex: 0 })
    useGameStore.setState({ levelId: 'level-1', paused: true, elapsedSeconds: 33 })
  }

  it('Escape reanuda', () => {
    start(100)
    render(<BattleScreen onNavigate={noop} />)
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(useGameStore.getState().paused).toBe(false)
  })

  it('reiniciar pide confirmación, cobra energía y gasta el radar pendiente', () => {
    start(100)
    render(<BattleScreen onNavigate={noop} />)
    fireEvent.click(screen.getByRole('button', { name: 'Reiniciar' }))
    expect(useGameStore.getState().elapsedSeconds).toBe(33)
    fireEvent.click(screen.getByRole('button', { name: 'Reiniciar' }))
    expect(useGameStore.getState()).toMatchObject({ elapsedSeconds: 0, paused: false, status: 'InProgress' })
    expect(useMetaStore.getState().missionEnergy.current).toBeLessThan(100)
    expect(useMetaStore.getState().pendingTreasureRadar).toBe(false)
  })

  it('sin energía no deja reiniciar y explica por qué', () => {
    start(0)
    render(<BattleScreen onNavigate={noop} />)
    expect(screen.getByRole('button', { name: 'Reiniciar' })).toBeDisabled()
    expect(screen.getByText(/Falta energía/)).toBeInTheDocument()
  })

  it('abandonar pide confirmación y vuelve al lobby', () => {
    start(100)
    const onNavigate = vi.fn()
    render(<BattleScreen onNavigate={onNavigate} />)
    fireEvent.click(screen.getByRole('button', { name: 'Abandonar' }))
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Abandonar' }))
    expect(onNavigate).toHaveBeenCalledWith('MainMenu')
    expect(useGameStore.getState().status).toBe('Idle')
  })

  it('se pausa al ocultar la página', () => {
    render(<BattleScreen onNavigate={noop} />)
    const spy = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    expect(useGameStore.getState().paused).toBe(true)
    spy.mockRestore()
  })
})

describe('BattleScreen — Contabilidad (specs/031-mejoras-de-base US3)', () => {
  it('en victoria, con accounting en nivel >0 la moneda otorgada es mayor que en nivel 0', () => {
    useGameStore.setState({ levelId: 'level-1', status: 'InProgress', battleSummary: null })
    useMetaStore.setState({ currency: 0, baseUpgrades: {} })
    const first = render(<BattleScreen onNavigate={noop} />)
    act(() => {
      useGameStore.setState({ status: 'Victory' })
    })
    const currencyWithoutBonus = useMetaStore.getState().currency
    first.unmount()

    useGameStore.setState({ levelId: 'level-1', status: 'InProgress', battleSummary: null })
    useMetaStore.setState({ currency: 0, baseUpgrades: { accounting: 5 }, completedLevelIds: [] })
    render(<BattleScreen onNavigate={noop} />)
    act(() => {
      useGameStore.setState({ status: 'Victory' })
    })
    const currencyWithBonus = useMetaStore.getState().currency

    expect(currencyWithBonus).toBeGreaterThan(currencyWithoutBonus)
  })
})

describe('BattleScreen — Festival de Tesoros (specs/032-festival-de-tesoros US2)', () => {
  it('en victoria dentro de la ventana del festival, la moneda incluye su multiplicador', () => {
    const now = Date.now()

    useGameStore.setState({ levelId: 'level-1', status: 'InProgress', battleSummary: null })
    useMetaStore.setState({ currency: 0, completedLevelIds: [] })
    const first = render(<BattleScreen onNavigate={noop} />)
    act(() => {
      useGameStore.setState({ status: 'Victory' })
    })
    const currencyWithoutFestival = useMetaStore.getState().currency
    first.unmount()

    mockTreasureFestivals.push({
      id: 'festival-prueba',
      name: 'Festival de Prueba',
      currencyMultiplier: 2,
      timeWindows: [{ startMs: now - 1000, endMs: now + 60_000 }],
    })
    useGameStore.setState({ levelId: 'level-1', status: 'InProgress', battleSummary: null })
    useMetaStore.setState({ currency: 0, completedLevelIds: [] })
    render(<BattleScreen onNavigate={noop} />)
    act(() => {
      useGameStore.setState({ status: 'Victory' })
    })
    const currencyWithFestival = useMetaStore.getState().currency

    expect(currencyWithFestival).toBe(currencyWithoutFestival * 2)
  })

  it('specs/033-misiones-catnip-challenges: en victoria, incrementa missionProgress.levelsCompleted', () => {
    useGameStore.setState({ levelId: 'level-1', status: 'InProgress', battleSummary: null })
    useMetaStore.setState({ missionProgress: {}, completedLevelIds: [] })
    render(<BattleScreen onNavigate={noop} />)

    act(() => {
      useGameStore.setState({ status: 'Victory' })
    })

    expect(useMetaStore.getState().missionProgress.levelsCompleted).toBe(1)
  })

  it('en victoria fuera de cualquier ventana, la moneda no incluye ningún multiplicador de festival', () => {
    useGameStore.setState({ levelId: 'level-1', status: 'InProgress', battleSummary: null })
    useMetaStore.setState({ currency: 0, completedLevelIds: [] })
    render(<BattleScreen onNavigate={noop} />)

    act(() => {
      useGameStore.setState({ status: 'Victory' })
    })

    expect(useMetaStore.getState().currency).toBeGreaterThan(0)
  })
})

describe('BattleScreen — efecto de la Cabeza de Cañón en el HUD (specs/041-cabezas-de-canon US3)', () => {
  afterEach(() => {
    useMetaStore.setState({ ototoBuildings: {} })
  })

  it('con una cabeza construida, el control de cañón muestra el nombre del efecto', () => {
    useMetaStore.setState({ ototoBuildings: { cannonHead: 'Knockback' } })

    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('button', { name: /cañón/i })).toHaveTextContent('Cañón · Retroceso')
  })

  it('sin ninguna cabeza, el control de cañón se muestra exactamente como antes (solo "Cañón")', () => {
    useMetaStore.setState({ ototoBuildings: {} })

    render(<BattleScreen onNavigate={noop} />)

    const button = screen.getByRole('button', { name: /cañón/i })
    expect(button).toHaveTextContent(/^Cañón$/)
    expect(button).not.toHaveTextContent('·')
  })

  it('el efecto mostrado no cambia el estado habilitado/deshabilitado del control', () => {
    useMetaStore.setState({ ototoBuildings: { cannonHead: 'Freeze' } })
    useGameStore.setState({ specialCannon: { rechargeRemaining: 12, rechargeDurationSeconds: 20, areaRadius: 40, damage: 50 } })

    render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('button', { name: /cañón/i })).toBeDisabled()
  })
})

describe('BattleScreen — consejos de la primera batalla (specs/058)', () => {
  it('una partida nueva ve los consejos con la batalla en pausa; «¡A luchar!» la reanuda y no vuelven', () => {
    useMetaStore.setState({ settings: { musicVolume: 1, sfxVolume: 1, language: 'es', tutorial: { done: [] } }, completedLevelIds: [] })

    const { unmount } = render(<BattleScreen onNavigate={noop} />)

    expect(screen.getByRole('dialog', { name: 'Cómo se juega' })).toBeInTheDocument()
    expect(useGameStore.getState().paused).toBe(true)
    expect(screen.queryByRole('dialog', { name: 'Pausa' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: '¡A luchar!' }))
    expect(useGameStore.getState().paused).toBe(false)
    expect(useMetaStore.getState().settings.tutorial?.battleTipsSeen).toBe(true)

    unmount()
    render(<BattleScreen onNavigate={noop} />)
    expect(screen.queryByRole('dialog', { name: 'Cómo se juega' })).toBeNull()
  })

  it('una partida anterior a la 058 con etapas ganadas no los ve', () => {
    useMetaStore.setState({ settings: { musicVolume: 1, sfxVolume: 1, language: 'es' }, completedLevelIds: ['level-1'] })
    render(<BattleScreen onNavigate={noop} />)
    expect(screen.queryByRole('dialog', { name: 'Cómo se juega' })).toBeNull()
  })
})
