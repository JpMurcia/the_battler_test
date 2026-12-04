/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

/** specs/057: evento con el que Chrome y Edge ofrecen instalar la app (no está en lib.dom). */
interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
  prompt(): Promise<void>
}

interface WindowEventMap {
  beforeinstallprompt: BeforeInstallPromptEvent
  appinstalled: Event
}

interface Navigator {
  /** Safari en iOS: verdadero si la página se abrió desde la pantalla de inicio. */
  readonly standalone?: boolean
}
