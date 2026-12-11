import { create } from 'zustand'

/** specs/082-comodidad-y-accesibilidad (US5): avisos breves que se van solos. */
export type ToastKind = 'info' | 'success' | 'warning'

export interface Toast {
  id: number
  kind: ToastKind
  text: string
  durationMs: number
}

/** FR-008: entre 2 y 4 s, como mucho 2 a la vez; los demás esperan en cola. */
export const TOAST_MIN_MS = 2000
export const TOAST_MAX_MS = 4000
export const TOAST_DEFAULT_MS = 3000
export const MAX_VISIBLE_TOASTS = 2

interface ToastState {
  visible: Toast[]
  queue: Toast[]
  show: (toast: { kind?: ToastKind; text: string; durationMs?: number }) => number
  dismiss: (id: number) => void
  clear: () => void
}

let nextId = 1
const timers = new Map<number, ReturnType<typeof setTimeout>>()

const clampDuration = (ms: number | undefined) => Math.min(TOAST_MAX_MS, Math.max(TOAST_MIN_MS, ms ?? TOAST_DEFAULT_MS))

export const useToastStore = create<ToastState>((set, get) => {
  const startTimer = (toast: Toast) => {
    timers.set(
      toast.id,
      setTimeout(() => get().dismiss(toast.id), toast.durationMs),
    )
  }
  return {
    visible: [],
    queue: [],
    show({ kind = 'info', text, durationMs }) {
      // El mismo aviso ya en pantalla no se repite (p. ej. tocar dos veces una etapa sin energía).
      const repeated = get().visible.find((toast) => toast.text === text)
      if (repeated) return repeated.id
      const toast: Toast = { id: nextId++, kind, text, durationMs: clampDuration(durationMs) }
      if (get().visible.length < MAX_VISIBLE_TOASTS) {
        set((state) => ({ visible: [...state.visible, toast] }))
        startTimer(toast)
      } else {
        set((state) => ({ queue: [...state.queue, toast] }))
      }
      return toast.id
    },
    dismiss(id) {
      clearTimeout(timers.get(id))
      timers.delete(id)
      const { visible, queue } = get()
      const rest = visible.filter((toast) => toast.id !== id)
      const [promoted, ...waiting] = queue.filter((toast) => toast.id !== id)
      if (promoted && rest.length < MAX_VISIBLE_TOASTS) {
        set({ visible: [...rest, promoted], queue: waiting })
        startTimer(promoted)
      } else {
        set({ visible: rest, queue: queue.filter((toast) => toast.id !== id) })
      }
    },
    clear() {
      for (const timer of timers.values()) clearTimeout(timer)
      timers.clear()
      set({ visible: [], queue: [] })
    },
  }
})

/** Atajo para usar fuera de React (acciones del store, manejadores). */
export const toast = {
  show: (options: Parameters<ToastState['show']>[0]) => useToastStore.getState().show(options),
}
