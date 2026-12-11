import { useEffect } from 'react'
import { startBattleHaptics } from '../native/battleHaptics'
import { haptics } from '../native/haptics'
import { useMetaStore } from '../state/useMetaStore'
import type { Screen } from '../types/screen'
import { applyComfort } from './applyComfort'
import { resolveComfort } from './comfort'

/**
 * specs/082: aplica la comodidad del jugador (texto, movimiento, vibración). Se lee con una suscripción y no con
 * un selector, para no volver a renderizar `App` al cambiar ajustes (Constitución § VI, igual que el audio).
 */
export function useComfortSync(screen: Screen | null): void {
  useEffect(() => {
    const apply = (settings: Parameters<typeof applyComfort>[0]) => {
      applyComfort(settings)
      haptics.setEnabled(resolveComfort(settings).haptics)
    }
    apply(useMetaStore.getState().settings)
    return useMetaStore.subscribe((next, prev) => {
      if (next.settings !== prev.settings) apply(next.settings)
    })
  }, [])

  useEffect(() => (screen === 'Battle' ? startBattleHaptics() : undefined), [screen])
}
