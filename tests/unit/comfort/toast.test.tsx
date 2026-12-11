import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastHost } from '../../../src/ui/toast/ToastHost'
import { MAX_VISIBLE_TOASTS, TOAST_MAX_MS, toast, useToastStore } from '../../../src/ui/toast/toast'

describe('specs/082 — avisos breves (FR-008)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    useToastStore.getState().clear()
    vi.useRealTimers()
  })

  it('muestra como mucho dos a la vez y el resto espera en cola', () => {
    toast.show({ text: 'uno' })
    toast.show({ text: 'dos' })
    toast.show({ text: 'tres' })
    expect(useToastStore.getState().visible.map((t) => t.text)).toEqual(['uno', 'dos'])
    expect(useToastStore.getState().visible.length).toBe(MAX_VISIBLE_TOASTS)
    act(() => vi.advanceTimersByTime(TOAST_MAX_MS))
    expect(useToastStore.getState().visible.map((t) => t.text)).toEqual(['tres'])
    act(() => vi.advanceTimersByTime(TOAST_MAX_MS))
    expect(useToastStore.getState().visible).toEqual([])
  })

  it('no repite un aviso que ya está en pantalla y limita la duración a 2–4 s', () => {
    toast.show({ text: 'igual', durationMs: 60_000 })
    toast.show({ text: 'igual' })
    expect(useToastStore.getState().visible).toHaveLength(1)
    expect(useToastStore.getState().visible[0].durationMs).toBe(TOAST_MAX_MS)
  })

  it('se anuncia en una región de estado sin mover el foco', () => {
    render(<ToastHost />)
    act(() => {
      toast.show({ kind: 'success', text: 'Guardado' })
    })
    const region = screen.getByRole('status')
    expect(region.getAttribute('aria-live')).toBe('polite')
    expect(region.textContent).toContain('Guardado')
  })
})
