import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getPresentation } from '../../../src/data/unitPresentation'
import { LibraryPanel } from '../../../src/screens/panels/LibraryPanel'
import { UnitDetailPanel } from '../../../src/screens/shared/UnitDetailPanel'
import { ComicViewer } from '../../../src/screens/heroes/ComicViewer'
import { PanelOverlay } from '../../../src/screens/shared/PanelOverlay'
import { useMetaStore } from '../../../src/state/useMetaStore'

const cat = { level: 1, experienceInvested: 0, evolutionStage: 'Base' as const, plusLevel: 0 }
const button = (name: string | RegExp) => screen.getByRole('button', { name })
const press = (name: string | RegExp) => fireEvent.click(button(name))
const tab = (name: RegExp) => fireEvent.click(screen.getByRole('tab', { name }))

beforeEach(() => {
  useMetaStore.setState({
    settings: { musicVolume: 1, sfxVolume: 1, language: 'es' },
    ownedCats: { 'basic-cat': cat, 'cat-yunque': { ...cat, level: 4, plusLevel: 2 } },
    encounteredEnemyCatIds: ['enemy-la-mascara', 'basic-cat'],
    activeTeamCatIds: ['basic-cat'],
    currency: 10_000,
    grantedArcRewardIds: [],
    evolutionItems: {},
  })
})

describe('galería (US1)', () => {
  it('los obtenidos son botones con nivel; los demás, siluetas sin nombre ni acción', () => {
    render(<LibraryPanel />)
    expect(button(/Gato Yunque.*Nivel 4\+2/)).toBeInTheDocument()
    expect(screen.getAllByRole('img', { name: /Personaje no obtenido/ })).toHaveLength(44)
    expect(screen.queryByText(/Gato Tanque/)).not.toBeInTheDocument()
    expect(document.body.innerHTML).not.toContain('Gato Supremo')
    expect(screen.getByText('46 de 46')).toBeInTheDocument()
  })

  it('Enemigos: se abren solo los encontrados, con datos base y sin Mejorar ni coste', () => {
    render(<LibraryPanel initialSide="enemy" />)
    expect(screen.getAllByRole('img', { name: 'Enemigo no encontrado' })).toHaveLength(34) // 35 solo enemigos (specs/075 y 078) menos La Máscara, la única encontrada
    press(/La Máscara/)
    const sheet = within(screen.getByRole('dialog', { name: 'La Máscara' }))
    expect(sheet.getByTestId('detail-stat-hp')).toHaveTextContent('25000')
    expect(sheet.getByTestId('detail-stat-damage')).toHaveTextContent('250')
    expect(sheet.getByText(/Inmune a: Golpe Letal, Killer, Retroceso/)).toBeInTheDocument()
    expect(sheet.queryByText('Coste')).not.toBeInTheDocument()
    expect(sheet.queryByText('Tiempo de recarga')).not.toBeInTheDocument()
    expect(sheet.queryByRole('button', { name: /Mejorar|equipo/ })).not.toBeInTheDocument()
  })

  it('un enemigo encontrado no cuenta como obtenido', () => {
    useMetaStore.setState({ ownedCats: {}, encounteredEnemyCatIds: ['basic-cat'] })
    render(<UnitDetailPanel catId="basic-cat" onClose={() => {}} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('los filtros sobreviven a abrir y cerrar una ficha; el aviso vacío permite limpiar', () => {
    render(<LibraryPanel />)
    fireEvent.change(screen.getByRole('combobox', { name: 'Toda rareza' }), { target: { value: 'Normal' } })
    const count = screen.getByRole('status').textContent
    const card = button(/Gato Yunque/)
    card.focus()
    fireEvent.click(card)
    press('Cerrar Gato Yunque')
    expect(screen.getByRole('status')).toHaveTextContent(count!)
    expect(card).toHaveFocus()
    press('Alien')
    expect(screen.getByText('Ningún personaje cumple esos filtros.')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: 'Limpiar filtros' })[1])
    expect(screen.getByText('46 de 46')).toBeInTheDocument()
  })
})

describe('ficha (US2)', () => {
  it('las cifras suman el nivel efectivo (4+2) y las flechas cambian de pestaña', () => {
    render(<UnitDetailPanel catId="cat-yunque" onClose={() => {}} />)
    expect(screen.getByTestId('detail-stat-hp')).toHaveTextContent('325')
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Estadísticas' }), { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: 'Historia' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Historia' })).toHaveFocus()
  })

  it('sin capacidad gráfica hay retrato y no hay poses', () => {
    render(<UnitDetailPanel catId="cat-yunque" onClose={() => {}} />)
    expect(document.querySelector('.hero-show__zone > .unit-portrait')).not.toBeNull()
    expect(screen.queryByRole('group', { name: 'Poses' })).not.toBeInTheDocument()
  })

  it('lleva al lobby y cambia el equipo; no lo deja vacío ni lo desborda', () => {
    const onTeamChange = vi.fn()
    useMetaStore.setState((state) => ({ settings: { ...state.settings, lobby: { mode: 'diorama' } } }))
    render(<UnitDetailPanel catId="basic-cat" onClose={() => {}} onTeamChange={onTeamChange} />)
    press('Llevar al lobby')
    expect(useMetaStore.getState().settings.lobby).toMatchObject({ heroCatId: 'basic-cat', mode: 'hero' })
    press('Quitar del equipo')
    expect(screen.getByText('El equipo no puede quedar vacío.')).toBeInTheDocument()
    expect(onTeamChange).not.toHaveBeenCalled()
  })

  it('añadir con el equipo lleno se explica; con hueco, se guarda', () => {
    useMetaStore.setState({ activeTeamCatIds: Array.from({ length: 10 }, (_unused, i) => `x${i}`) })
    const { unmount } = render(<UnitDetailPanel catId="basic-cat" onClose={() => {}} />)
    press('Añadir al equipo')
    expect(screen.getByText('El equipo está lleno.')).toBeInTheDocument()
    unmount()
    useMetaStore.setState({ activeTeamCatIds: ['cat-yunque'] })
    render(<UnitDetailPanel catId="basic-cat" onClose={() => {}} />)
    press('Añadir al equipo')
    expect(useMetaStore.getState().activeTeamCatIds).toEqual(['cat-yunque', 'basic-cat'])
  })

  it('Escape cierra solo el diálogo interior', () => {
    const outer = vi.fn()
    const inner = vi.fn()
    render(
      <PanelOverlay labelledBy="fuera" onClose={outer}>
        <UnitDetailPanel catId="basic-cat" onClose={inner} />
      </PanelOverlay>,
    )
    fireEvent.keyDown(screen.getByRole('dialog', { name: 'Gato Básico' }), { key: 'Escape' })
    expect(inner).toHaveBeenCalledTimes(1)
    expect(outer).not.toHaveBeenCalled()
  })
})

describe('Mejorar (US3)', () => {
  it('con el foco perdido en la página, Escape cierra solo el diálogo de encima', () => {
    const outer = vi.fn()
    const inner = vi.fn()
    render(
      <PanelOverlay labelledBy="fuera" onClose={outer}>
        <UnitDetailPanel catId="basic-cat" onClose={inner} />
      </PanelOverlay>,
    )
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(inner).toHaveBeenCalledTimes(1)
    expect(outer).not.toHaveBeenCalled()
  })

  it('está en todas las pestañas, sube un nivel por pulsación y avisa de la escena que se abre', () => {
    render(<UnitDetailPanel catId="cat-yunque" onClose={() => {}} />)
    for (const name of [/Historia/, /Galería/, /Extras/, /Estadísticas/]) {
      tab(name)
      expect(button(/^Mejorar/)).toHaveTextContent('Mejora disponible')
    }
    press(/^Mejorar/)
    expect(screen.getByTestId('level-gain')).toHaveTextContent('325 → 338')
    expect(screen.getByText(/Se abre la escena/)).toHaveTextContent('Mil martillazos')
    press(/Subir nivel/)
    expect(useMetaStore.getState()).toMatchObject({ currency: 9600 })
    expect(useMetaStore.getState().ownedCats['cat-yunque'].level).toBe(5)
    expect(screen.getByRole('status')).toHaveTextContent('Nueva escena en la Galería: Mil martillazos')
  })

  it('sin saldo o en el tope, el botón queda desactivado con su motivo', () => {
    useMetaStore.setState({ currency: 0 })
    const { unmount } = render(<UnitDetailPanel catId="cat-yunque" onClose={() => {}} />)
    press(/^Mejorar/)
    expect(button(/Subir nivel/)).toBeDisabled()
    expect(button(/Subir nivel/)).toHaveTextContent('Saldo insuficiente')
    unmount()
    useMetaStore.setState({ currency: 10_000, ownedCats: { 'cat-yunque': { ...cat, level: 10, evolutionStage: 'Second' } } })
    render(<UnitDetailPanel catId="cat-yunque" onClose={() => {}} />)
    press(/^Mejorar/)
    expect(button(/Subir nivel/)).toBeDisabled()
    expect(button(/Subir nivel/)).toHaveTextContent('Nivel máximo actual')
    expect(screen.getByText(/El tope sube al completar «.*Arco 2»: 20/)).toBeInTheDocument()
    expect(screen.getByText(/Requiere nivel 30 \(tope actual: 10\)/)).toBeInTheDocument()
  })

  it('despertar cambia la forma y sus cifras', () => {
    useMetaStore.setState({ ownedCats: { 'cat-yunque': { ...cat, level: 10 } } })
    render(<UnitDetailPanel catId="cat-yunque" onClose={() => {}} />)
    press(/^Mejorar/)
    press('Evolucionar a Evolucionada')
    expect(screen.getByRole('status')).toHaveTextContent('Forma despierta: Evolucionada')
    tab(/Estadísticas/)
    expect(screen.getByTestId('detail-stat-hp')).toHaveTextContent('490.1')
  })
})

describe('historia y escenas (US4)', () => {
  it('lo no despierto no se lee', () => {
    render(<UnitDetailPanel catId="cat-yunque" onClose={() => {}} />)
    tab(/Historia/)
    expect(screen.getByText(getPresentation('cat-yunque').lore[0])).toBeInTheDocument()
    expect(screen.queryByText(getPresentation('cat-yunque').lore[1])).not.toBeInTheDocument()
    expect(screen.getAllByText('Se revela al despertar esta forma.')).toHaveLength(2)
  })

  it('las escenas cerradas no revelan título; ver una la marca como vista', () => {
    render(<UnitDetailPanel catId="cat-yunque" onClose={() => {}} />)
    tab(/Galería/)
    expect(screen.queryByText('Mil martillazos')).not.toBeInTheDocument()
    expect(screen.getByText('Nivel 5')).toBeInTheDocument()
    press(/Sin yunque/)
    expect(useMetaStore.getState().settings.seenScenes).toEqual(['cat-yunque/0'])
    expect(screen.getByRole('dialog', { name: 'Sin yunque' })).toBeInTheDocument()
  })

  it('el cómic avanza con botones, flechas y reproducción', () => {
    vi.useFakeTimers()
    const scene = getPresentation('cat-yunque').scenes[1]
    render(<ComicViewer scene={scene} onClose={() => {}} />)
    press('Viñeta siguiente')
    expect(screen.getByText(scene.panels[1].text)).toBeInTheDocument()
    fireEvent.keyDown(button('Viñeta siguiente'), { key: 'ArrowLeft' })
    expect(screen.getByText(scene.panels[0].text)).toBeInTheDocument()
    press('Reproducir')
    for (let i = 0; i < 3; i += 1) vi.advanceTimersByTime(0)
    vi.useRealTimers()
    expect(button('Pausar')).toBeInTheDocument()
  })

  it('un enemigo encontrado tiene todas sus escenas abiertas', () => {
    render(<UnitDetailPanel catId="enemy-la-mascara" side="enemy" onClose={() => {}} />)
    tab(/Galería/)
    expect(button(/La primera máscara/)).toBeInTheDocument()
    expect(button(/Vestidor/)).toBeInTheDocument()
  })
})

describe('extras (US5)', () => {
  it('muestra combos con su bono y miembros, o un estado vacío', () => {
    const { unmount } = render(<UnitDetailPanel catId="basic-cat" onClose={() => {}} />)
    tab(/Extras/)
    expect(screen.getByText('Núcleo Original')).toBeInTheDocument()
    expect(screen.getByText('+5 % de energía')).toBeInTheDocument()
    expect(screen.getByText('sin obtener')).toBeInTheDocument()
    unmount()
    render(<UnitDetailPanel catId="cat-yunque" onClose={() => {}} />)
    tab(/Extras/)
    expect(screen.getByText('Sin combos ni variantes por ahora.')).toBeInTheDocument()
  })
})
