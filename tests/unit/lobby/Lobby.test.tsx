import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getActiveWindow } from '../../../src/data/calendar'
import { EVENT_BANNERS } from '../../../src/data/events'
import { GACHA_BANNERS } from '../../../src/data/gacha'
import { db, ensureDefaultProfile } from '../../../src/db'
import { HubScreen } from '../../../src/screens/HubScreen'
import { drawerMemory } from '../../../src/screens/lobby/drawerMemory'
import { LevelSelectScreen } from '../../../src/screens/LevelSelectScreen'
import { LazyStage, StageBoundary } from '../../../src/screens/shared/LazyStage'
import { createPlayer } from '../../../src/players/playerRegistry'
import { TitleScreen } from '../../../src/screens/TitleScreen'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { DEFAULT_THEME } from '../../../src/theme/presets'

const cat = { level: 3, experienceInvested: 0, evolutionStage: 'Base' as const, plusLevel: 0 }
const settings = { musicVolume: 1, sfxVolume: 1, language: 'es' }
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const press = (name: string | RegExp) => fireEvent.click(button(name))

beforeEach(() => {
  drawerMemory.open = null
  useMetaStore.setState({
    settings,
    currency: 500,
    npCurrency: 42,
    ownedCats: { 'basic-cat': cat, 'speed-cat': cat },
    activeTeamCatIds: ['speed-cat'],
    missionEnergy: { current: 8, max: 10, regenPerSecond: 0, lastUpdatedAt: 0 },
    gamatotoExpedition: null,
    gachaStorage: [],
    ototoConstruction: null,
    ototoBuildings: {},
    readNewsIds: [],
    completedLevelIds: [],
  })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('lobby: destinos en dos toques como máximo (FR-002)', () => {
  it.each([
    [['Preparación', 'Equipar'], 'Equipar'],
    [['Preparación', 'Mejorar'], 'Mejorar'],
    [['Preparación', 'Cuerpo Ototo'], 'Cuerpo Ototo'],
    [['Personajes'], 'Personajes'],
    [[/^Gamatoto/], 'Gamatoto'],
    [['Cápsula de Gatos'], 'Cápsula de Gatos'],
    [[/^Almacén/], 'Almacén'],
    [['Tienda'], 'Tienda'],
    [[/^Misiones/], 'Misiones'],
    [['Tesoros'], 'Menú de Tesoros'],
    [['Perfil de Jugador'], 'Perfil de Jugador'],
    [['Buzón de Noticias'], 'Buzón de Noticias'],
    [['Configuración'], 'Configuración'],
  ] as [(string | RegExp)[], string][])('%s abre «%s»', (path, dialog) => {
    render(<HubScreen onNavigate={vi.fn()} />)
    path.forEach(press)
    expect(screen.getByRole('dialog', { name: dialog })).toBeInTheDocument()
    press(`Cerrar ${dialog}`)
    expect(screen.queryByRole('dialog', { name: dialog })).not.toBeInTheDocument()
    if (path.length === 2) expect(screen.getByRole('dialog', { name: 'Preparación' })).toBeInTheDocument()
  })
})

describe('lobby: recursos e indicaciones', () => {
  it('muestra NP y las cápsulas guardadas', () => {
    useMetaStore.setState({ gachaStorage: [{ id: 1 }, { id: 2 }] as never })
    render(<HubScreen onNavigate={vi.fn()} />)
    expect(screen.getByText('NP: 42')).toBeInTheDocument()
    expect(button(/^Almacén/).querySelector('.hub-dock__badge')!.textContent).toBe('2')
  })

  it('la expedición pasa de cuenta atrás a lista sin recargar', () => {
    vi.useFakeTimers()
    useMetaStore.setState({ gamatotoExpedition: { optionId: 'gamatoto-corta', startedAtMs: Date.now() - 5 * 60_000 + 3000 } })
    render(<HubScreen onNavigate={vi.fn()} />)
    expect(button(/^Gamatoto/)).toHaveTextContent('0:03')
    act(() => vi.advanceTimersByTime(4000))
    expect(button(/^Gamatoto/)).toHaveTextContent('Lista')
    expect(button(/^Gamatoto/).querySelector('.hub-dock__badge')).not.toBeNull()
  })

  it('un evento activo aparece con su tiempo, lleva al mapa y desaparece al terminar', () => {
    vi.useFakeTimers()
    const banner = EVENT_BANNERS[0]
    const end = getActiveWindow(banner, new Date(2027, 0, 5).getTime())!.endMs // specs/061: días 1–10, termina el 11 a las 00:00
    vi.setSystemTime(end - 2000)
    const onNavigate = vi.fn()
    render(<HubScreen onNavigate={onNavigate} />)
    const event = button(new RegExp(banner.name))
    expect(event).toHaveTextContent('0:02')
    fireEvent.click(event)
    press('Ir al mapa')
    expect(onNavigate).toHaveBeenCalledWith('LevelSelect')
    act(() => vi.advanceTimersByTime(3000))
    expect(screen.queryByRole('button', { name: new RegExp(banner.name) })).not.toBeInTheDocument()
  })

  it('specs/062: un miércoles la Jornada de Energía sale en el lobby y en Eventos', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 9, 12)) // miércoles
    render(<HubScreen onNavigate={vi.fn()} />)
    const sale = button(/Jornada de Energía/)
    expect(sale).toHaveTextContent('12 h 0 min')
    fireEvent.click(sale)
    expect(screen.getByText('Entrar a una etapa cuesta la mitad de energía.')).toBeInTheDocument()
  })

  it('la promoción rota, se detiene con el foco y abre la Cápsula', () => {
    vi.useFakeTimers()
    render(<HubScreen onNavigate={vi.fn()} />)
    act(() => vi.advanceTimersByTime(6000))
    const promo = button(GACHA_BANNERS[1].name)
    act(() => promo.focus())
    act(() => vi.advanceTimersByTime(20_000))
    expect(promo).toHaveTextContent(GACHA_BANNERS[1].name)
    fireEvent.click(promo)
    expect(screen.getByRole('dialog', { name: 'Cápsula de Gatos' })).toBeInTheDocument()
  })
})

describe('lobby: formación', () => {
  it('se pliega, lo recuerda en la sesión y lleva a Equipar', () => {
    const first = render(<HubScreen onNavigate={vi.fn()} />)
    expect(button('Formación')).toHaveAttribute('aria-expanded', 'true')
    press('Editar formación')
    expect(screen.getByRole('dialog', { name: 'Equipar' })).toBeInTheDocument()
    press('Formación')
    first.unmount()
    render(<HubScreen onNavigate={vi.fn()} />)
    expect(button('Formación')).toHaveAttribute('aria-expanded', 'false')
  })

  it('sin equipo ni gatos sigue siendo utilizable', () => {
    useMetaStore.setState({ ownedCats: {}, activeTeamCatIds: [] })
    render(<HubScreen onNavigate={vi.fn()} />)
    expect(screen.getByText('Todavía no has elegido equipo.')).toBeInTheDocument()
    expect(screen.getByText('Todavía no tienes gatos')).toBeInTheDocument()
    expect(button(/¡Batalla!/)).toBeInTheDocument()
  })
})

describe('lobby: escenario y saga', () => {
  it('elige héroe, fondo y modo, y lo guarda al momento conservando lo demás', async () => {
    await ensureDefaultProfile()
    render(<HubScreen onNavigate={vi.fn()} />)
    expect(button(/^Saludar a/)).toBeInTheDocument()
    press('Personalizar escenario')
    const dialog = within(screen.getByRole('dialog'))
    fireEvent.click(dialog.getByRole('radio', { name: 'Islas del cielo' }))
    fireEvent.click(dialog.getByRole('radio', { name: 'Diorama de sagas' }))
    expect(screen.queryByRole('button', { name: /^Saludar a/ })).not.toBeInTheDocument()
    const heroes = within(dialog.getByRole('group', { name: 'Héroe' })).getAllByRole('radio')
    expect(heroes).toHaveLength(2)
    fireEvent.click(heroes[0])
    const lobby = { mode: 'hero', backdropId: 'cielo', heroCatId: 'basic-cat' }
    expect(useMetaStore.getState().settings).toEqual({ ...settings, lobby })
    await expect.poll(async () => (await db.settings.get(1))?.lobby).toEqual(lobby)
    useMetaStore.setState({ settings })
    await useMetaStore.getState().hydrate()
    expect(useMetaStore.getState().settings.lobby).toEqual(lobby)
  })

  it('aplicar Ajustes no pierde las preferencias del lobby', () => {
    useMetaStore.setState({ settings: { ...settings, lobby: { mode: 'diorama' } } })
    render(<HubScreen onNavigate={vi.fn()} />)
    press('Configuración')
    press('Aplicar/Guardar')
    expect(useMetaStore.getState().settings.lobby).toEqual({ mode: 'diorama' })
  })

  it('las flechas cambian la saga y el mapa se abre en ella', () => {
    const hub = render(<HubScreen onNavigate={vi.fn()} />)
    expect(button(/¡Batalla!/)).toHaveTextContent('Imperio de los Gatos')
    press('Saga siguiente')
    expect(button(/¡Batalla!/)).toHaveTextContent('Capítulo 1')
    hub.unmount()
    render(<LevelSelectScreen onNavigate={vi.fn()} />)
    expect(button('Capítulo 1')).toHaveClass('region-tab--active')
  })

  it('una saga guardada que ya no existe abre la primera', () => {
    useMetaStore.setState({ settings: { ...settings, lobby: { regionId: 'zz' } } })
    render(<LevelSelectScreen onNavigate={vi.fn()} />)
    expect(button('Imperio de los Gatos')).toHaveClass('region-tab--active')
  })

  it('deslizar cambia la saga solo en Diorama', () => {
    useMetaStore.setState({ settings: { ...settings, lobby: { mode: 'diorama' } } })
    const { container } = render(<HubScreen onNavigate={vi.fn()} />)
    const zone = container.querySelector('.lobby-zone__stage')!
    fireEvent.pointerDown(zone, { clientX: 300 })
    fireEvent.pointerUp(zone, { clientX: 100 })
    expect(useMetaStore.getState().settings.lobby?.regionId).toBe('imperio-de-los-gatos-cap1')
  })
})

describe('portada', () => {
  it('muestra emblema, noticias sin leer y Ajustes, y al cerrarlos sigue en la portada', () => {
    // specs/065: con un jugador ya creado, «Jugar» entra directo al lobby.
    localStorage.clear()
    createPlayer('Tester', 'basic-cat')
    const onNavigate = vi.fn()
    render(<TitleScreen onNavigate={onNavigate} />)
    expect(screen.getByRole('heading', { name: 'Battle Cats Web' })).toBeInTheDocument()
    expect(button('Buzón de Noticias').querySelector('.hub-dock__badge')).not.toBeNull()
    press('Buzón de Noticias')
    press('Cerrar Buzón de Noticias')
    press('Configuración')
    press('Aplicar/Guardar')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onNavigate).not.toHaveBeenCalled()
    press('Jugar')
    expect(onNavigate).toHaveBeenCalledWith('MainMenu')
  })
})

describe('escena: degradación (FR-013)', () => {
  it('sin WebGL deja el fondo fijo, oculto a lectores de pantalla', () => {
    const { container } = render(
      <LazyStage scene={{ kind: 'hero', heroCatId: 'basic-cat' }} backdropId="ciudadela" theme={DEFAULT_THEME} paused={false} zoneRef={{ current: null }} />,
    )
    expect(container.querySelector('.lobby-stage')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('canvas')).toBeNull()
  })

  it('un error de la escena no tumba la pantalla', () => {
    const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
    const Broken = () => {
      throw new Error('gpu')
    }
    const { container } = render(
      <StageBoundary>
        <Broken />
      </StageBoundary>,
    )
    expect(container).toBeEmptyDOMElement()
    silence.mockRestore()
  })
})

