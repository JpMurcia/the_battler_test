import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import App from '../../../src/App'
import { AppErrorBoundary } from '../../../src/AppStatus'
import { backStackSize, useBackHandler } from '../../../src/navigation/backStack'
import { useMetaStore } from '../../../src/state/useMetaStore'

vi.mock('../../../src/game/BattleStage', () => ({ BattleStage: () => null }))

const pressBack = () => act(() => void window.dispatchEvent(new PopStateEvent('popstate')))

function Window({ onBack }: { onBack: () => void }) {
  useBackHandler(onBack)
  return <p>ventana</p>
}

function Host() {
  const [open, setOpen] = useState(true)
  const [inner, setInner] = useState(true)
  useBackHandler(() => setOpen(false))
  return open ? <>{inner && <Window onBack={() => setInner(false)} />}</> : <p>cerrado</p>
}

describe('Atrás del celular (specs/054)', () => {
  it('cierra primero la ventana de arriba y después la de debajo', async () => {
    render(<Host />)
    expect(screen.getByText('ventana')).toBeInTheDocument()
    pressBack()
    await waitFor(() => expect(screen.queryByText('ventana')).toBeNull())
    pressBack()
    await waitFor(() => expect(screen.getByText('cerrado')).toBeInTheDocument())
  })

  it('deja de escuchar al desmontar', () => {
    const onBack = vi.fn()
    const before = backStackSize()
    const { unmount } = render(<Window onBack={onBack} />)
    expect(backStackSize()).toBe(before + 1)
    unmount()
    expect(backStackSize()).toBe(before)
  })
})

describe('Errores (specs/054)', () => {
  it('si la carga falla se ofrece reintentar', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const hydrate = vi.fn().mockRejectedValueOnce(new Error('sin base de datos')).mockResolvedValue(undefined)
    useMetaStore.setState({ isHydrated: false, hydrate })
    render(<App />)
    const retry = await screen.findByRole('button', { name: /Reintentar|Retry|重试|Réessayer/ })
    fireEvent.click(retry)
    expect(hydrate).toHaveBeenCalledTimes(2)
  })

  it('un error de render muestra la recuperación y vuelve al inicio', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    useMetaStore.setState({ isHydrated: true })
    let broken = true
    const Boom = () => {
      if (broken) throw new Error('boom')
      return <p>bien</p>
    }
    const onReset = vi.fn(() => (broken = false))
    render(
      <AppErrorBoundary onReset={onReset}>
        <Boom />
      </AppErrorBoundary>,
    )
    fireEvent.click(screen.getByRole('button'))
    expect(onReset).toHaveBeenCalledOnce()
    expect(screen.getByText('bien')).toBeInTheDocument()
  })
})
