import { Capacitor } from '@capacitor/core'
import { backStackSize } from '../navigation/backStack'

/** specs/079. Verdadero dentro de la app de Android (APK); falso en cualquier navegador. */
export const isNativeApp = () => Capacitor.isNativePlatform()

/**
 * specs/079. Botón Atrás de Android: cierra lo que esté abierto, como en el navegador (specs/054); sin nada que cerrar,
 * manda la app al fondo en vez de cerrarla.
 */
export async function listenAndroidBack(): Promise<void> {
  const { App } = await import('@capacitor/app')
  await App.addListener('backButton', () => {
    if (backStackSize() > 0) history.back()
    else void App.minimizeApp()
  })
}
