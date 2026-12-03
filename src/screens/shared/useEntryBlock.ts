import { useEffect } from 'react'
import { getEntryBlock, type EntryBlock } from '../../state/stageEntry'
import { useMetaStore } from '../../state/useMetaStore'
import { useNow } from './useNow'

const REFRESH_MS = 5000

/** Estado de entrada a una etapa, al día con la energía recuperada y la hora. */
export function useEntryBlock(levelId: string | null): EntryBlock | null {
  const now = useNow(REFRESH_MS)
  const energy = useMetaStore((state) => state.missionEnergy)
  const highest = useMetaStore((state) => state.highestUnlockedLevelIndex)
  const refresh = useMetaStore((state) => state.refreshMissionEnergy)
  useEffect(() => refresh(), [now, refresh])
  return levelId ? getEntryBlock(levelId, highest, energy, now) : null
}
