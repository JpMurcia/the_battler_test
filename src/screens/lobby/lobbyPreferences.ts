import type { LobbyPreferences } from '../../db'
import { BACKDROP_IDS, type BackdropId } from '../../game/lobby/backdrops'

export interface ResolvedLobby {
  mode: 'hero' | 'diorama'
  heroCatId: string | undefined
  backdropId: BackdropId
  regionId: string
}

interface LobbyContext {
  ownedCatIds: string[]
  activeTeamCatIds: string[]
  regionIds: string[]
}

/** specs/047 (data-model.md): cualquier preferencia ausente o caducada cae en su valor por defecto. */
export function resolveLobby(prefs: LobbyPreferences | undefined, { ownedCatIds, activeTeamCatIds, regionIds }: LobbyContext): ResolvedLobby {
  const owned = new Set(ownedCatIds)
  const hero = [prefs?.heroCatId, ...activeTeamCatIds, ...ownedCatIds].find((id) => id !== undefined && owned.has(id))
  const region = prefs?.regionId
  return {
    mode: prefs?.mode === 'diorama' ? 'diorama' : 'hero',
    heroCatId: hero,
    backdropId: BACKDROP_IDS.find((id) => id === prefs?.backdropId) ?? BACKDROP_IDS[0],
    regionId: region && regionIds.includes(region) ? region : (regionIds[0] ?? ''),
  }
}
