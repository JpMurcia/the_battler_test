import { isEventStageId, resolveLevel } from '../data/events'
import { findArcByLevelId } from '../data/sagaArcs'
import { TREASURE_FESTIVALS, getActiveTreasureFestival } from '../data/treasureFestival'
import { useMetaStore } from './useMetaStore'

/** Lo otorgado de verdad en la última victoria (specs/049 FR-024). No se guarda. */
export interface BattleSummary {
  coins: number
  treasureIds: string[]
  catIds: string[]
  items: { itemId: string; count: number }[]
  arcIds: string[]
  treasureSetIds: string[]
}

const added = (before: string[], after: string[]) => after.filter((id) => !before.includes(id))

/** Otorga la victoria con las reglas de siempre y devuelve la diferencia entre antes y después. */
export function grantVictory(levelId: string | null): BattleSummary {
  const before = useMetaStore.getState()
  const level = levelId ? resolveLevel(levelId) : undefined
  if (level) {
    // specs/013, 025, 031 y 032: los cuatro multiplicadores se combinan en el momento de otorgar.
    before.addCurrency(
      Math.round(
        level.currencyReward *
          before.getActiveBonusMultiplier('CurrencyRewardMultiplier') *
          before.getActiveComboBonusMultiplier('CurrencyRewardMultiplier') *
          before.getBaseUpgradeCurrencyMultiplier() *
          (getActiveTreasureFestival(TREASURE_FESTIVALS, Date.now())?.currencyMultiplier ?? 1),
      ),
    )
    // specs/033: cualquier victoria cuenta, incluida la fase especial de un evento.
    before.recordMissionProgress('levelsCompleted', 1)
    // specs/014 (FR-004): la fase especial no participa del desbloqueo secuencial.
    if (!isEventStageId(level.id)) {
      before.markLevelCompleted(level.id)
      before.unlockNextLevel(level.id)
    }
    // specs/012 (US4/US8): tesoro y gato de primera victoria, luego recompensas de arco si ya cierra.
    before.grantLevelRewards(level.id)
    const arc = findArcByLevelId(level.id)
    if (arc) before.claimArcRewardsIfComplete(arc.id)
    // specs/017 (US2/FR-009): "Radar de Tesoro" consumido al entrar.
    if (before.pendingTreasureRadar) before.grantRandomUnownedTreasure()
  }
  before.clearPendingTreasureRadar()

  const after = useMetaStore.getState()
  return {
    coins: after.currency - before.currency,
    treasureIds: added(before.obtainedTreasureIds, after.obtainedTreasureIds),
    catIds: added(Object.keys(before.ownedCats), Object.keys(after.ownedCats)),
    items: Object.entries(after.battleItemInventory)
      .map(([itemId, count]) => ({ itemId, count: count - (before.battleItemInventory[itemId] ?? 0) }))
      .filter(({ count }) => count > 0),
    arcIds: added(before.grantedArcRewardIds, after.grantedArcRewardIds),
    treasureSetIds: added(before.grantedTreasureSetIds, after.grantedTreasureSetIds),
  }
}
