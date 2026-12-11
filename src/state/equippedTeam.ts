import { useMemo } from 'react'
import { CATS } from '../data/cats'
import { MAX_ACTIVE_TEAM_SIZE, useMetaStore } from './useMetaStore'

/**
 * Los gatos que de verdad salen a la batalla: los de la formación guardada que tienes, o, si aún no guardaste
 * ninguna, tus gatos en orden del catálogo, hasta 10. Preparación, el lobby, el resultado y la barra de despliegue
 * usan esta misma regla, así lo que se ve equipado es lo que entra.
 */
export function getEquippedTeam(ownedCatIds: readonly string[], activeTeamCatIds: readonly string[]): string[] {
  const owned = new Set(ownedCatIds)
  return CATS.filter((cat) => owned.has(cat.id) && (activeTeamCatIds.length === 0 || activeTeamCatIds.includes(cat.id)))
    .slice(0, MAX_ACTIVE_TEAM_SIZE)
    .map((cat) => cat.id)
}

export function useEquippedTeam(): string[] {
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const team = useMetaStore((state) => state.activeTeamCatIds)
  return useMemo(() => getEquippedTeam(Object.keys(ownedCats), team), [ownedCats, team])
}
