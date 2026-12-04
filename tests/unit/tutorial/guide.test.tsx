import { fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HubScreen } from '../../../src/screens/HubScreen'
import { useMetaStore } from '../../../src/state/useMetaStore'

const settings = (tutorial?: { done: string[]; hidden?: boolean }) => ({ musicVolume: 1, sfxVolume: 1, language: 'es', tutorial })
const guide = () => screen.queryByRole('region', { name: 'Primeros pasos' })

beforeEach(() => {
  useMetaStore.setState({
    settings: settings({ done: [] }),
    completedLevelIds: [],
    ownedCats: { 'basic-cat': { level: 1, experienceInvested: 0, evolutionStage: 'Base', plusLevel: 0 } },
  })
})

describe('specs/058 — guía de primeros pasos en el lobby', () => {
  it('una partida nueva ve el primer paso; «Ir» lleva al mapa', () => {
    const onNavigate = vi.fn()
    render(<HubScreen onNavigate={onNavigate} />)

    const card = guide()!
    expect(within(card).getByText('Gana tu primera etapa')).toBeInTheDocument()
    expect(within(card).getByText('0/3')).toBeInTheDocument()
    fireEvent.click(within(card).getByRole('button', { name: 'Ir' }))
    expect(onNavigate).toHaveBeenCalledWith('LevelSelect')
  })

  it('con la etapa ganada y un gato mejorado, el paso siguiente es la Cápsula; abrirla lo cumple', () => {
    useMetaStore.setState({
      completedLevelIds: ['level-1'],
      ownedCats: { 'basic-cat': { level: 2, experienceInvested: 0, evolutionStage: 'Base', plusLevel: 0 } },
    })
    render(<HubScreen onNavigate={vi.fn()} />)

    expect(within(guide()!).getByText('Abre la Cápsula de Gatos')).toBeInTheDocument()
    fireEvent.click(within(guide()!).getByRole('button', { name: 'Ir' }))
    expect(useMetaStore.getState().settings.tutorial?.done).toContain('capsule')
  })

  it('con todo hecho felicita y «Entendido» la cierra', () => {
    useMetaStore.setState({
      settings: settings({ done: ['capsule'] }),
      completedLevelIds: ['level-1'],
      ownedCats: { 'basic-cat': { level: 2, experienceInvested: 0, evolutionStage: 'Base', plusLevel: 0 } },
    })
    render(<HubScreen onNavigate={vi.fn()} />)

    expect(within(guide()!).getByText('¡Listo! Ya conoces lo básico.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Entendido' }))
    expect(guide()).toBeNull()
  })

  it('«Ocultar guía» la quita', () => {
    render(<HubScreen onNavigate={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar guía' }))
    expect(guide()).toBeNull()
    expect(useMetaStore.getState().settings.tutorial?.hidden).toBe(true)
  })

  it('una partida anterior a la 058 con progreso no la ve, ni abrir la Cápsula la activa', () => {
    useMetaStore.setState({ settings: settings(undefined), completedLevelIds: ['level-1'] })
    render(<HubScreen onNavigate={vi.fn()} />)
    expect(guide()).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Cápsula de Gatos/ }))
    expect(useMetaStore.getState().settings.tutorial).toBeUndefined()
  })

  it('«Repetir la guía» en Ajustes la vuelve a mostrar', () => {
    useMetaStore.setState({ settings: settings({ done: [], hidden: true }) })
    render(<HubScreen onNavigate={vi.fn()} />)
    expect(guide()).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Configuración' }))
    fireEvent.click(screen.getByRole('button', { name: 'Repetir la guía' }))
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar/Guardar' }))
    expect(guide()).not.toBeNull()
  })
})
