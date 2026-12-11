import { isNativeApp, listenAndroidBack } from '../native/nativeApp'
import { requestPersistenceOnce } from './persistStorage'
import { usePwaStore } from './pwaStore'

/** Mínimo entre dos búsquedas de versión nueva al volver a la pestaña (research R2). */
export const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000

/** Verdadero si la página se abrió como app instalada (Android, escritorio o iPhone). */
export function isRunningInstalled(win: Window = window): boolean {
  return (
    win.matchMedia?.('(display-mode: standalone)').matches ||
    win.matchMedia?.('(display-mode: fullscreen)').matches ||
    win.navigator.standalone === true
  )
}

/**
 * specs/057-instalacion-sin-conexion. Se llama una vez en `main.tsx`, antes de montar React, porque
 * `beforeinstallprompt` llega pronto. En desarrollo no registra el service worker (FR-011).
 */
export function registerPwa(): void {
  const store = usePwaStore.getState()
  // specs/079: la APK ya trae todos los archivos; ni se instala ni usa service worker (taparía la versión nueva).
  if (isNativeApp()) {
    store.markInstalled()
    void listenAndroidBack()
    return
  }
  if (isRunningInstalled()) store.markInstalled()

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    usePwaStore.getState().setInstallPrompt(event)
  })
  window.addEventListener('appinstalled', () => {
    usePwaStore.getState().markInstalled()
    void requestPersistenceOnce()
  })

  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return

  import('virtual:pwa-register')
    .then(({ registerSW }) => {
      const updateSW = registerSW({
        immediate: true,
        // FR-007: nunca se recarga solo; el aviso deja decidir al jugador.
        onNeedRefresh: () => usePwaStore.getState().markUpdateReady(() => updateSW(true)),
        onRegisteredSW: (_url, registration) => {
          if (!registration) return
          // Al abrir el juego se busca versión nueva aunque el navegador no lo haga solo al recargar (SC-006).
          const check = () =>
            registration.update().catch(() => {
              // Sin red o el PC apagado: se volverá a intentar la próxima vez.
            })
          void check()
          let lastCheck = Date.now()
          document.addEventListener('visibilitychange', () => {
            if (document.visibilityState !== 'visible' || Date.now() - lastCheck < UPDATE_CHECK_INTERVAL_MS) return
            lastCheck = Date.now()
            void check()
          })
        },
      })
    })
    .catch((error: unknown) => console.warn('[specs/057] no se pudo registrar el modo sin conexión', error))
}
