import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EventBanner } from '../../src/data/events'
import type { Level } from '../../src/data/levels'

// specs/062: la Jornada de Energía (miércoles) rebaja los costes; aquí se prueban los costes base sin depender del día.
vi.mock('../../src/data/energySale', async (importOriginal) => ({ ...(await importOriginal<typeof import('../../src/data/energySale')>()), ENERGY_SALES: [] }))

// specs/014-banner-evento-especial: valores mutables/compartidos con los mocks de abajo — vi.mock se hoistea
// por encima de imports/variables normales, así que vi.hoisted es la única vía soportada para exponerlos.
const { mockEventBanners, mockTreasureFestivals, MOCK_LEVELS } = vi.hoisted(() => ({
  mockEventBanners: [] as EventBanner[],
  // specs/032-festival-de-tesoros: mismo patrón mutable que mockEventBanners.
  mockTreasureFestivals: [] as { id: string; name: string; currencyMultiplier: number; timeWindows: { startMs: number; endMs: number }[] }[],
  MOCK_LEVELS: [
    {
      id: 'level-1',
      name: 'Nivel 1',
      playerBaseHp: 1000,
      enemyBaseHp: 1000,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 100,
      enemyWave: [],
      energyCost: 20,
      region: 'imperio-de-los-gatos',
      difficulty: 1,
      mapPosition: { x: 15, y: 80 },
    },
    {
      id: 'level-2',
      name: 'Nivel 2',
      playerBaseHp: 1000,
      enemyBaseHp: 1000,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 100,
      enemyWave: [],
      energyCost: 20,
      region: 'imperio-de-los-gatos',
      difficulty: 2,
      mapPosition: { x: 45, y: 55 },
    },
    // specs/028-ajustes-combate-mapa-disenos (US2): segunda región, para ejercitar el filtrado por pestañas
    // sin afectar a los tests de 'imperio-de-los-gatos' de arriba (siguen viendo Nivel 1/Nivel 2 en la
    // primera pestaña, seleccionada por defecto).
    {
      id: 'level-cap1-1',
      name: 'Nivel Capítulo 1',
      playerBaseHp: 1000,
      enemyBaseHp: 1000,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 100,
      enemyWave: [],
      energyCost: 20,
      region: 'imperio-de-los-gatos-cap1',
      difficulty: 3,
      mapPosition: { x: 20, y: 90 },
    },
  ] as Level[],
}))

vi.mock('../../src/data/levels', () => ({ LEVELS: MOCK_LEVELS }))

// resolveLevel/isEventStageId se reimplementan aquí (no `...actual`): una función spread de `actual` conserva
// su closure sobre el `EVENT_BANNERS` ORIGINAL del módulo real, no sobre `mockEventBanners` (gotcha de vi.mock).
vi.mock('../../src/data/events', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/data/events')>()
  return {
    ...actual,
    EVENT_BANNERS: mockEventBanners,
    resolveLevel: (levelId: string) =>
      MOCK_LEVELS.find((level) => level.id === levelId) ?? mockEventBanners.map((banner) => banner.specialStage).find((stage) => stage.id === levelId),
    isEventStageId: (levelId: string) => mockEventBanners.some((banner) => banner.specialStage.id === levelId),
  }
})

// specs/032-festival-de-tesoros: getActiveTreasureFestival/getFestivalTimeRemainingMs se reimplementan
// igual que resolveLevel arriba, para operar sobre mockTreasureFestivals en vez del catálogo real.
vi.mock('../../src/data/treasureFestival', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../src/data/treasureFestival')>()
  return {
    ...actual,
    TREASURE_FESTIVALS: mockTreasureFestivals,
    getActiveTreasureFestival: (_festivals: unknown, nowMs: number) =>
      mockTreasureFestivals.find((festival) => festival.timeWindows.some((w) => nowMs >= w.startMs && nowMs < w.endMs)),
    getFestivalTimeRemainingMs: (festival: (typeof mockTreasureFestivals)[number], nowMs: number) => {
      const activeWindow = festival.timeWindows.find((w) => nowMs >= w.startMs && nowMs < w.endMs)
      return activeWindow ? activeWindow.endMs - nowMs : 0
    },
  }
})

const { LevelSelectScreen } = await import('../../src/screens/LevelSelectScreen')
const { useGameStore } = await import('../../src/state/useGameStore')
const { useMetaStore } = await import('../../src/state/useMetaStore')

beforeEach(() => {
  useMetaStore.setState({
    highestUnlockedLevelIndex: 0,
    completedLevelIds: [],
    missionEnergy: { current: 100, max: 100, regenPerSecond: 0, lastUpdatedAt: 0 },
  })
  useGameStore.getState().reset()
  mockEventBanners.length = 0
  mockTreasureFestivals.length = 0
})

describe('LevelSelectScreen — mapa de nodos (specs/023-mapa-de-etapas-visual US1)', () => {
  it('refleja el estado correcto por nodo (bloqueado/disponible) y un nodo bloqueado explica por qué sin dejar entrar', () => {
    const onNavigate = vi.fn()
    render(<LevelSelectScreen onNavigate={onNavigate} />)

    const unlockedNode = screen.getByRole('button', { name: 'Nivel 1' })
    const lockedNode = screen.getByRole('button', { name: 'Nivel 2' })
    expect(unlockedNode).not.toBeDisabled()
    expect(unlockedNode).toHaveClass('stage-node--unlocked')
    expect(lockedNode).toHaveClass('stage-node--locked')

    fireEvent.click(lockedNode)

    expect(screen.getByRole('button', { name: '¡Atacar!' })).toBeDisabled()
    expect(screen.getByText('Antes supera: Nivel 1')).toBeInTheDocument()
    expect(onNavigate).not.toHaveBeenCalled()
    expect(useGameStore.getState().levelId).toBeNull()

    fireEvent.keyDown(screen.getByRole('complementary'), { key: 'Escape' })
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    expect(lockedNode).toHaveFocus()
  })

  it('un nodo completado refleja ese estado y desbloquea el siguiente', () => {
    useMetaStore.setState({ highestUnlockedLevelIndex: 1, completedLevelIds: ['level-1'] })
    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Nivel 1' })).toHaveClass('stage-node--completed')
    expect(screen.getByRole('button', { name: 'Nivel 2' })).not.toBeDisabled()
    expect(screen.getByRole('button', { name: 'Nivel 2' })).toHaveClass('stage-node--unlocked')
  })

  it('tocar un nodo disponible abre el panel de detalle con nombre, estrellas y costo de energía', () => {
    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Nivel 1' }))

    expect(screen.getByText('Nivel 1', { selector: '.stage-detail-panel__title' })).toBeInTheDocument()
    expect(screen.getByText('Dificultad:').parentElement).toHaveTextContent('1')
    expect(screen.getByTestId('stage-energy-cost')).toHaveTextContent('20')
    expect(screen.getByRole('button', { name: '¡Atacar!' })).not.toBeDisabled()
  })

  it('"¡Atacar!" descuenta la energía de misión y navega a Battle, igual que el "Jugar" anterior', () => {
    const onNavigate = vi.fn()
    render(<LevelSelectScreen onNavigate={onNavigate} />)

    fireEvent.click(screen.getByRole('button', { name: 'Nivel 1' }))
    fireEvent.click(screen.getByRole('button', { name: '¡Atacar!' }))

    expect(onNavigate).toHaveBeenCalledWith('Battle')
    expect(useGameStore.getState().levelId).toBe('level-1')
    expect(useMetaStore.getState().missionEnergy.current).toBe(80)
  })

  it('"¡Atacar!" queda deshabilitado sin energía de misión suficiente y no navega', () => {
    useMetaStore.setState({ missionEnergy: { current: 5, max: 100, regenPerSecond: 0, lastUpdatedAt: 0 } })
    const onNavigate = vi.fn()
    render(<LevelSelectScreen onNavigate={onNavigate} />)

    fireEvent.click(screen.getByRole('button', { name: 'Nivel 1' }))
    const attackButton = screen.getByRole('button', { name: '¡Atacar!' })
    expect(attackButton).toHaveAttribute('aria-disabled', 'true') // specs/082: sin energía explica el motivo al tocarlo

    fireEvent.click(attackButton)

    expect(onNavigate).not.toHaveBeenCalled()
    expect(useGameStore.getState().levelId).toBeNull()
    expect(useMetaStore.getState().missionEnergy.current).toBe(5)
  })

  it('el panel se reactiva a missionEnergy sin cerrarse (Edge Cases)', () => {
    render(<LevelSelectScreen onNavigate={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Nivel 1' }))
    expect(screen.getByRole('button', { name: '¡Atacar!' })).not.toBeDisabled()

    act(() => {
      useMetaStore.setState({ missionEnergy: { current: 0, max: 100, regenPerSecond: 0, lastUpdatedAt: 0 } })
    })

    expect(screen.getByRole('button', { name: '¡Atacar!' })).toHaveAttribute('aria-disabled', 'true') // specs/082: sin energía explica el motivo al tocarlo
  })
})

describe('LevelSelectScreen — banner de evento (specs/014-banner-evento-especial / specs/023 FR-008)', () => {
  const activeBanner: EventBanner = {
    id: 'test-banner',
    name: 'Banner de Prueba',
    energyCost: 10,
    timeWindows: [{ startMs: Date.now() - 1000, endMs: Date.now() + 1000 * 60 * 60 }],
    specialStage: {
      id: 'test-banner-stage',
      name: 'Fase Especial de Prueba',
      playerBaseHp: 1000,
      enemyBaseHp: 500,
      maxEnergy: 100,
      energyRegenPerSecond: 5,
      currencyReward: 200,
      enemyWave: [],
      energyCost: 10,
      region: 'test',
      difficulty: 1,
      mapPosition: { x: 90, y: 12 },
    },
  }

  it('un banner activo aparece como nodo distinguido, fuera de la cadena de líneas de desbloqueo', () => {
    mockEventBanners.push(activeBanner)
    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    const eventNode = screen.getByRole('button', { name: 'Fase Especial de Prueba' })
    expect(eventNode).toHaveClass('stage-node--event')
    expect(eventNode).not.toBeDisabled()
  })

  it('un banner fuera de ventana horaria no se muestra', () => {
    mockEventBanners.push({
      ...activeBanner,
      timeWindows: [{ startMs: Date.now() - 1000 * 60 * 60 * 24 * 2, endMs: Date.now() - 1000 * 60 * 60 * 24 }],
    })
    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    expect(screen.queryByRole('button', { name: 'Fase Especial de Prueba' })).not.toBeInTheDocument()
  })

  it('seleccionar el nodo de evento con energía suficiente navega a Battle con la specialStage, sin exigir desbloqueo secuencial', () => {
    mockEventBanners.push(activeBanner)
    useMetaStore.setState({ highestUnlockedLevelIndex: 0 }) // nada desbloqueado todavía
    const onNavigate = vi.fn()
    render(<LevelSelectScreen onNavigate={onNavigate} />)

    fireEvent.click(screen.getByRole('button', { name: 'Fase Especial de Prueba' }))
    fireEvent.click(screen.getByRole('button', { name: '¡Atacar!' }))

    expect(onNavigate).toHaveBeenCalledWith('Battle')
    expect(useGameStore.getState().levelId).toBe('test-banner-stage')
  })

  it('sin energía de misión suficiente, "¡Atacar!" del nodo de evento está deshabilitado y no navega', () => {
    mockEventBanners.push(activeBanner)
    useMetaStore.setState({ missionEnergy: { current: 5, max: 100, regenPerSecond: 0, lastUpdatedAt: 0 } })
    const onNavigate = vi.fn()
    render(<LevelSelectScreen onNavigate={onNavigate} />)

    fireEvent.click(screen.getByRole('button', { name: 'Fase Especial de Prueba' }))
    const attackButton = screen.getByRole('button', { name: '¡Atacar!' })
    expect(attackButton).toHaveAttribute('aria-disabled', 'true') // specs/082: sin energía explica el motivo al tocarlo

    fireEvent.click(attackButton)

    expect(onNavigate).not.toHaveBeenCalled()
    expect(useGameStore.getState().levelId).toBeNull()
  })
})

describe('LevelSelectScreen — Menú de Tesoros como panel propio (specs/026-navegacion-hub-mockup, US5/FR-010)', () => {
  it('el botón "Tesoros X%" abre TreasureMenuScreen superpuesto sin ocultar el mapa, con el mismo progreso', () => {
    useMetaStore.setState({ obtainedTreasureIds: ['tesoro-nivel-1', 'tesoro-nivel-2', 'tesoro-imperio-cap1-etapa-1'] })
    const onNavigate = vi.fn()
    render(<LevelSelectScreen onNavigate={onNavigate} />)

    // El % cuenta los tesoros de los sets: 2 + 48 por cada capítulo (027, 060, 063 y 072) + 32 del Archipiélago (075) = 226; 3/226 ≈ 1%.
    fireEvent.click(screen.getByRole('button', { name: /Tesoros 1%/ }))

    expect(screen.getByRole('heading', { name: 'Tesoros' })).toBeInTheDocument()
    // El mapa de etapas sigue en el documento detrás del panel (FR-004, mismo criterio que HubScreen).
    expect(screen.getByRole('heading', { name: 'Selección de Nivel' })).toBeInTheDocument()
  })

  it('cerrar el panel de Tesoros vuelve al Mapa de Etapas, no al Hub', () => {
    useMetaStore.setState({ obtainedTreasureIds: [] })
    const onNavigate = vi.fn()
    render(<LevelSelectScreen onNavigate={onNavigate} />)

    fireEvent.click(screen.getByRole('button', { name: /Tesoros 0%/ }))
    fireEvent.click(screen.getByRole('button', { name: /Cerrar Menú de Tesoros/ }))

    expect(screen.queryByRole('heading', { name: 'Menú de Tesoros' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Selección de Nivel' })).toBeInTheDocument()
    expect(onNavigate).not.toHaveBeenCalled()
  })
})

describe('LevelSelectScreen — pestañas de región (specs/028-ajustes-combate-mapa-disenos US2)', () => {
  it('Acceptance Scenario 1: existen al menos 2 pestañas, con la primera región (por orden de LEVELS) seleccionada por defecto', () => {
    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Imperio de los Gatos' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Capítulo 1' })).toBeInTheDocument()
    // Primera región (imperio-de-los-gatos) activa por defecto: sus nodos se ven, los de Capítulo 1 no.
    expect(screen.getByRole('button', { name: 'Nivel 1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nivel 2' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nivel Capítulo 1' })).not.toBeInTheDocument()
  })

  it('Acceptance Scenario 2: tocar otra pestaña cambia qué nodos se ven', () => {
    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Capítulo 1' }))
    // specs/064: los capítulos se ven como el Mundo Felino; las etapas, dentro de su lugar.
    expect(screen.getByRole('button', { name: /^Puerto Bigote,/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nivel 1' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Nivel 2' })).not.toBeInTheDocument()
  })

  it('Acceptance Scenario 4: cambiar de pestaña no altera el estado bloqueado/disponible/completado de ningún nivel', () => {
    useMetaStore.setState({ highestUnlockedLevelIndex: 1, completedLevelIds: ['level-1'] })
    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Nivel 1' })).toHaveClass('stage-node--completed')
    expect(screen.getByRole('button', { name: 'Nivel 2' })).toHaveClass('stage-node--unlocked')

    fireEvent.click(screen.getByRole('button', { name: 'Capítulo 1' }))
    // specs/064: un lugar con todas sus etapas bloqueadas se ve bloqueado.
    expect(screen.getByRole('button', { name: /^Puerto Bigote,/ })).toHaveAttribute('aria-disabled', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Imperio de los Gatos' }))
    // Mismo estado que antes de cambiar de pestaña — cambiar de pestaña es puramente presentación (FR-008).
    expect(screen.getByRole('button', { name: 'Nivel 1' })).toHaveClass('stage-node--completed')
    expect(screen.getByRole('button', { name: 'Nivel 2' })).toHaveClass('stage-node--unlocked')
  })

  it('Acceptance Scenario 4b: un nivel bloqueado en cualquier pestaña no deja entrar', () => {
    const onNavigate = vi.fn()
    render(<LevelSelectScreen onNavigate={onNavigate} />)

    fireEvent.click(screen.getByRole('button', { name: 'Capítulo 1' }))
    // specs/064: el lugar bloqueado no se abre, así que ninguna de sus etapas se puede elegir.
    fireEvent.click(screen.getByRole('button', { name: /^Puerto Bigote,/ }))

    expect(screen.queryByRole('button', { name: 'Nivel Capítulo 1' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '¡Atacar!' })).not.toBeInTheDocument()
    expect(onNavigate).not.toHaveBeenCalled()
  })

  it('Acceptance Scenario 5: el nodo de un banner de evento activo sigue visible en cualquier pestaña, fuera de la cadena de pestañas', () => {
    mockEventBanners.push({
      id: 'test-banner',
      name: 'Banner de Prueba',
      energyCost: 10,
      timeWindows: [{ startMs: Date.now() - 1000, endMs: Date.now() + 1000 * 60 * 60 }],
      specialStage: {
        id: 'test-banner-stage',
        name: 'Fase Especial de Prueba',
        playerBaseHp: 1000,
        enemyBaseHp: 500,
        maxEnergy: 100,
        energyRegenPerSecond: 5,
        currencyReward: 200,
        enemyWave: [],
        energyCost: 10,
        region: 'test',
        difficulty: 1,
        mapPosition: { x: 90, y: 12 },
      },
    })
    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Fase Especial de Prueba' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Capítulo 1' }))
    // specs/064 (US3): en el Mundo Felino el evento activo es una isla del mar.
    expect(screen.getByRole('button', { name: /^Banner de Prueba: / })).toBeInTheDocument()
  })
})

describe('LevelSelectScreen — Mundo Felino (specs/064)', () => {
  it('abrir un lugar muestra sus etapas; Atrás cierra el detalle, luego el lugar', () => {
    useMetaStore.setState({ highestUnlockedLevelIndex: 99 })
    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: 'Capítulo 1' }))
    fireEvent.click(screen.getByRole('button', { name: /^Puerto Bigote,/ }))
    const stop = screen.getByRole('button', { name: 'Nivel Capítulo 1' })
    expect(stop).toHaveClass('world-stop--unlocked')

    fireEvent.click(stop)
    expect(screen.getByRole('button', { name: '¡Atacar!' })).toBeEnabled()

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(screen.queryByRole('button', { name: '¡Atacar!' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nivel Capítulo 1' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Volver al mundo' }))
    expect(screen.queryByRole('button', { name: 'Nivel Capítulo 1' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Puerto Bigote,/ })).toBeInTheDocument()
  })
})

describe('LevelSelectScreen — banner de Festival de Tesoros (specs/032-festival-de-tesoros US1)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('con festival activo, muestra nombre/multiplicador y un countdown', () => {
    const now = Date.now()
    mockTreasureFestivals.push({
      id: 'festival-prueba',
      name: 'Festival de Prueba',
      currencyMultiplier: 2,
      timeWindows: [{ startMs: now - 1000, endMs: now + 10_000 }],
    })

    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    expect(screen.getByText(/Festival de Prueba/)).toBeInTheDocument()
    expect(screen.getByText(/x2/)).toBeInTheDocument()
  })

  it('el countdown decrece con el tiempo real', () => {
    const now = Date.now()
    mockTreasureFestivals.push({
      id: 'festival-prueba',
      name: 'Festival de Prueba',
      currencyMultiplier: 2,
      timeWindows: [{ startMs: now - 1000, endMs: now + 10_000 }],
    })

    render(<LevelSelectScreen onNavigate={vi.fn()} />)
    const before = screen.getByTestId('treasure-festival-banner').textContent

    act(() => {
      vi.advanceTimersByTime(3000)
    })

    expect(screen.getByTestId('treasure-festival-banner').textContent).not.toBe(before)
  })

  it('fuera de cualquier ventana, no muestra ningún banner', () => {
    render(<LevelSelectScreen onNavigate={vi.fn()} />)

    expect(screen.queryByTestId('treasure-festival-banner')).not.toBeInTheDocument()
  })
})
