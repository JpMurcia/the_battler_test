import { create } from 'zustand'

/**
 * specs/057-instalacion-sin-conexion. Estado de la app instalable (data-model.md § PwaState): no es progreso del
 * jugador y no se guarda. Lo alimenta `registerPwa()` con eventos del navegador; la UI lo lee por eventos discretos.
 */
export interface PwaState {
  /** Evento guardado para abrir el diálogo de instalación desde Ajustes. */
  installPrompt: BeforeInstallPromptEvent | null
  installed: boolean
  /** Hay una versión nueva esperando. */
  updateReady: boolean
  /** «Luego» en el aviso: oculto el resto de la sesión. */
  updateDismissed: boolean
  /** Activa la versión que espera y recarga; `null` en desarrollo o sin soporte. */
  applyUpdate: (() => Promise<void>) | null
  setInstallPrompt: (event: BeforeInstallPromptEvent | null) => void
  markInstalled: () => void
  markUpdateReady: (apply: () => Promise<void>) => void
  dismissUpdate: () => void
}

export const usePwaStore = create<PwaState>((set) => ({
  installPrompt: null,
  installed: false,
  updateReady: false,
  updateDismissed: false,
  applyUpdate: null,
  setInstallPrompt: (installPrompt) => set({ installPrompt }),
  markInstalled: () => set({ installed: true, installPrompt: null }),
  markUpdateReady: (applyUpdate) => set({ updateReady: true, applyUpdate }),
  dismissUpdate: () => set({ updateDismissed: true }),
}))
