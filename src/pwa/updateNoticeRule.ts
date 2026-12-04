import type { Screen } from '../types/screen'

/**
 * specs/057 (FR-007). El aviso de versión nueva nunca sale en batalla: recargar perdería la batalla en curso, que no se
 * guarda (Constitución § V). En el resultado sí, porque las recompensas ya se guardaron al terminar la batalla.
 */
export function shouldShowUpdateNotice(screen: Screen, { updateReady, updateDismissed }: { updateReady: boolean; updateDismissed: boolean }): boolean {
  return updateReady && !updateDismissed && screen !== 'Battle'
}
