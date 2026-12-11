import { EVENT_BANNERS, isEventActive, isEventStageId, resolveLevel } from '../data/events'
import { translateNow } from '../i18n/useTranslation'
import { formatDuration } from '../screens/shared/formatDuration'
import { toast } from '../ui/toast/toast'
import { LEVELS } from '../data/levels'
import { getMissionEnergyCost } from '../data/missionEnergyCost'
import { isModeStageId } from '../data/modes/modeIds'
import { isModeLocked, nextModeStageId } from './modeHandlers'
import { useGameStore } from './useGameStore'
import { useMetaStore } from './useMetaStore'

/** Motivo por el que no se puede entrar a una etapa (specs/049 FR-014). */
export type EntryBlock = { kind: 'locked'; previousName: string } | { kind: 'event' } | { kind: 'mode' } | { kind: 'energy'; missing: number; waitSeconds: number | null }

type EnergyPool = { current: number; regenPerSecond: number }

export function getEntryBlock(levelId: string, highestUnlocked: number, energy: EnergyPool, nowMs: number): EntryBlock | null {
  if (isModeStageId(levelId)) {
    // specs/066: cada modo decide cuándo se abre.
    if (isModeLocked(levelId, nowMs)) return { kind: 'mode' }
  } else if (isEventStageId(levelId)) {
    const banner = EVENT_BANNERS.find((candidate) => candidate.specialStage.id === levelId)
    if (!banner || !isEventActive(banner, nowMs)) return { kind: 'event' }
  } else {
    const index = LEVELS.findIndex((level) => level.id === levelId)
    if (index > highestUnlocked) return { kind: 'locked', previousName: LEVELS[index - 1]?.name ?? '' }
  }
  const missing = getMissionEnergyCost(levelId, nowMs) - energy.current
  if (missing <= 0) return null
  return { kind: 'energy', missing: Math.ceil(missing), waitSeconds: energy.regenPerSecond > 0 ? missing / energy.regenPerSecond : null }
}

/** Única entrada a una etapa: mapa, reinicio y resultado cobran y validan igual (FR-026). */
export function enterStage(levelId: string): boolean {
  const meta = useMetaStore.getState()
  if (!resolveLevel(levelId)) return false
  meta.refreshMissionEnergy()
  const { highestUnlockedLevelIndex, missionEnergy } = useMetaStore.getState()
  const block = getEntryBlock(levelId, highestUnlockedLevelIndex, missionEnergy, Date.now())
  if (block) {
    if (block.kind === 'energy') showNoEnergy(block.missing, block.waitSeconds)
    return false
  }
  if (!meta.spendMissionEnergy(levelId)) return false
  useGameStore.getState().startLevel(levelId, false, meta.consumeSelectedBattleItems())
  return true
}

/** Etapa que sigue a la dada en la campaña. */
export function getNextLevelId(levelId: string | null): string | null {
  if (isModeStageId(levelId)) return nextModeStageId(levelId)
  const index = LEVELS.findIndex((level) => level.id === levelId)
  return index >= 0 ? (LEVELS[index + 1]?.id ?? null) : null
}

/** specs/082 (FR-009): «Energía insuficiente» con cuánto falta y cuándo estará lista. */
function showNoEnergy(missing: number, waitSeconds: number | null): void {
  const time = waitSeconds === null ? '—' : formatDuration(Math.ceil(waitSeconds / 60) * 60)
  toast.show({ kind: 'warning', text: translateNow('toast.noEnergy').replace('{missing}', String(missing)).replace('{time}', time) })
}
