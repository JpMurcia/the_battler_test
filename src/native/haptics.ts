import { isNativeApp } from './nativeApp'

/** specs/082-comodidad-y-accesibilidad (US4): pulsos de vibración de la batalla. */
export type HapticPulse = 'deploy' | 'baseHit' | 'victory' | 'defeat'

/** Golpes seguidos a la base propia vibran como mucho una vez cada medio segundo (FR-006). */
export const BASE_HIT_MIN_INTERVAL_MS = 500

export interface HapticDriver {
  pulse: (pulse: HapticPulse) => Promise<void>
}

/** Vibración real de Capacitor; solo se carga dentro de la APK. */
const capacitorDriver: HapticDriver = {
  async pulse(pulse) {
    const { Haptics, ImpactStyle, NotificationType } = await import('@capacitor/haptics')
    switch (pulse) {
      case 'deploy':
        return Haptics.impact({ style: ImpactStyle.Light })
      case 'baseHit':
        return Haptics.impact({ style: ImpactStyle.Medium })
      case 'victory':
        return Haptics.notification({ type: NotificationType.Success })
      case 'defeat':
        return Haptics.notification({ type: NotificationType.Error })
    }
  },
}

/** Hay vibración solo en la app de Android; en el navegador el interruptor ni aparece (FR-007). */
export const hapticsAvailable = (): boolean => isNativeApp()

export interface Haptics {
  setEnabled: (enabled: boolean) => void
  pulse: (pulse: HapticPulse, nowMs?: number) => void
}

export function createHaptics(driver: HapticDriver | null): Haptics {
  let enabled = true
  let lastBaseHitAt = Number.NEGATIVE_INFINITY
  return {
    setEnabled(value) {
      enabled = value
    },
    pulse(pulse, nowMs = performance.now()) {
      if (!enabled || !driver) return
      if (pulse === 'baseHit') {
        if (nowMs - lastBaseHitAt < BASE_HIT_MIN_INTERVAL_MS) return
        lastBaseHitAt = nowMs
      }
      // Un dispositivo sin motor de vibración no debe romper el juego.
      driver.pulse(pulse).catch(() => undefined)
    },
  }
}

export const haptics = createHaptics(hapticsAvailable() ? capacitorDriver : null)
