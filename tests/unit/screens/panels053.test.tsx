import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EventPanel } from '../../../src/screens/EventPanel'
import { PrepPanel } from '../../../src/screens/lobby/PrepPanel'
import { NewsPanel } from '../../../src/screens/NewsPanel'
import { UnitSlots } from '../../../src/screens/shared/UnitSlots'
import { useMetaStore } from '../../../src/state/useMetaStore'

beforeEach(() =>
  useMetaStore.setState({
    activeTeamCatIds: ['basic-cat'],
    ownedCats: { 'basic-cat': { level: 1, experienceInvested: 0, evolutionStage: 'Base', plusLevel: 0 } },
    readNewsIds: [],
  }),
)

describe('Paneles (specs/053)', () => {
  it('Eventos lleva al mapa', () => {
    const onMap = vi.fn()
    render(<EventPanel onMap={onMap} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ir al mapa' }))
    expect(onMap).toHaveBeenCalledOnce()
  })

  it('Preparación abre Equipar y Mejorar, con el tamaño del equipo', () => {
    const onOpen = vi.fn()
    render(<PrepPanel onOpen={onOpen} />)
    expect(screen.getByText('1/10')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Equipar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Mejorar' }))
    expect(onOpen.mock.calls).toEqual([['Equip'], ['Upgrade']])
  })

  it('Noticias ofrece ir a la pantalla de la noticia solo si puede abrirla', () => {
    const onOpen = vi.fn()
    const { rerender } = render(<NewsPanel />)
    expect(screen.queryByRole('button')).toBeNull()
    rerender(<NewsPanel onOpen={onOpen} />)
    fireEvent.click(screen.getAllByRole('button')[0])
    expect(onOpen).toHaveBeenCalledOnce()
  })

  it('las casillas completan con huecos y avisan de cuál se quita', () => {
    const onPick = vi.fn()
    const { container } = render(<UnitSlots catIds={['basic-cat']} size={10} onPick={onPick} pickLabel="Quitar" />)
    expect(container.querySelectorAll('.slot--empty')).toHaveLength(9)
    fireEvent.click(screen.getByRole('button', { name: 'Quitar Gato Básico' }))
    expect(onPick).toHaveBeenCalledWith('basic-cat')
  })
})
