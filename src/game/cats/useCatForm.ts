import { useMetaStore } from '../../state/useMetaStore'
import type { CatForm } from './catArt'

/** specs/043 (FR-011): forma que tiene el jugador; los enemigos salen siempre en la base. */
export function getPlayerForm(catId: string): CatForm {
  return useMetaStore.getState().ownedCats[catId]?.evolutionStage ?? 'Base'
}

export function useCatForm(catId: string, enemy: boolean): CatForm {
  return useMetaStore((state) => (enemy ? undefined : state.ownedCats[catId]?.evolutionStage)) ?? 'Base'
}
