import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { db, ensureDefaultProfile } from '../../../src/db'
import { createPlayer, readRegistry } from '../../../src/players/playerRegistry'
import { RedeemCodeSection } from '../../../src/screens/players/RedeemCodeSection'
import { TitleScreen } from '../../../src/screens/TitleScreen'
import { useMetaStore } from '../../../src/state/useMetaStore'

const reloadApp = vi.fn()
vi.mock('../../../src/players/reloadApp', () => ({ reloadApp: () => reloadApp() }))

beforeEach(() => {
  localStorage.clear()
  reloadApp.mockClear()
  useMetaStore.setState({ completedLevelIds: [] })
})

describe('specs/065 — portada con jugadores', () => {
  it('la primera vez «Jugar» pide nombre y avatar; «Empezar» crea el jugador y entra', () => {
    const onNavigate = vi.fn()
    render(<TitleScreen onNavigate={onNavigate} />)
    fireEvent.click(screen.getByRole('button', { name: 'Jugar' }))
    expect(onNavigate).not.toHaveBeenCalled()

    const start = screen.getByRole('button', { name: 'Empezar' })
    expect(start).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Nombre de jugador'), { target: { value: 'Sofi' } })
    fireEvent.click(screen.getByRole('button', { name: 'Avatar 3' }))
    fireEvent.click(start)

    expect(onNavigate).toHaveBeenCalledWith('MainMenu')
    expect(reloadApp).not.toHaveBeenCalled()
    expect(readRegistry().players).toMatchObject([{ name: 'Sofi', avatarCatId: 'speed-cat' }])
  })

  it('con jugador, saluda y «Cambiar» lista los jugadores; elegir otro recarga con su partida', () => {
    createPlayer('Uno', 'basic-cat', 1, 1)
    createPlayer('Dos', 'tank-cat', 1, 2)
    render(<TitleScreen onNavigate={vi.fn()} />)
    expect(screen.getByText('Dos')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Cambiar de jugador' }))
    expect(screen.getByRole('button', { name: /Dos/ })).toHaveAttribute('aria-current', 'true')
    fireEvent.click(screen.getByRole('button', { name: /Uno/ }))
    expect(reloadApp).toHaveBeenCalledTimes(1)
    expect(readRegistry().currentId).toBe('p1')
  })

  it('«Nuevo jugador» crea otra partida y recarga', () => {
    createPlayer('Uno', 'basic-cat', 1, 1)
    render(<TitleScreen onNavigate={vi.fn()} />)
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar de jugador' }))
    fireEvent.click(screen.getByRole('button', { name: 'Nuevo jugador' }))
    fireEvent.change(screen.getByLabelText('Nombre de jugador'), { target: { value: 'Tito' } })
    fireEvent.click(screen.getByRole('button', { name: 'Empezar' }))
    expect(reloadApp).toHaveBeenCalledTimes(1)
    expect(readRegistry().players.map(({ name }) => name)).toEqual(['Uno', 'Tito'])
  })
})

describe('specs/065 — Canjear código', () => {
  beforeEach(async () => {
    await db.delete()
    await db.open()
    await ensureDefaultProfile()
    await useMetaStore.getState().hydrate()
  })

  it('muestra los premios al canjear y el error al repetir', async () => {
    render(<RedeemCodeSection />)
    const input = screen.getByLabelText('Código')
    fireEvent.change(input, { target: { value: 'mundofelino' } })
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Canjear' }))
    })
    expect(await screen.findByRole('status')).toHaveTextContent(/\+2\.?000/)
    expect(screen.getByRole('status')).toHaveTextContent('Radar de Tesoro')

    fireEvent.change(input, { target: { value: 'MUNDOFELINO' } })
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Canjear' }))
    })
    expect(await screen.findByRole('alert')).toHaveTextContent('Ya canjeaste este código')
  })
})
