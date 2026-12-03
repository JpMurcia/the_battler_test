import { LEVELS } from '../../data/levels'
import type { LobbyPreferences } from '../../db'
import { useMetaStore } from '../../state/useMetaStore'
import { resolveLobby, type ResolvedLobby } from './lobbyPreferences'
import { getLobbySagas, type LobbySaga } from './sagas'

const SAGAS = getLobbySagas(LEVELS)

export interface LobbyState {
  lobby: ResolvedLobby
  sagas: LobbySaga[]
  saga: LobbySaga | undefined
  ownedCatIds: string[]
  saveLobby: (change: LobbyPreferences) => void
}

/** Preferencias del lobby ya resueltas y su escritura inmediata. */
export function useLobby(): LobbyState {
  const prefs = useMetaStore((state) => state.settings.lobby)
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const activeTeamCatIds = useMetaStore((state) => state.activeTeamCatIds)
  const updateSettings = useMetaStore((state) => state.updateSettings)
  const ownedCatIds = Object.keys(ownedCats)
  const lobby = resolveLobby(prefs, { ownedCatIds, activeTeamCatIds, regionIds: SAGAS.map(({ id }) => id) })

  return {
    lobby,
    sagas: SAGAS,
    saga: SAGAS.find(({ id }) => id === lobby.regionId),
    ownedCatIds,
    saveLobby: (change) => updateSettings({ lobby: { ...useMetaStore.getState().settings.lobby, ...change } }),
  }
}
