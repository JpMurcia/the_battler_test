import { isEventStageId, resolveLevel } from '../data/events'
import { BOARD_MAX_DICE } from '../data/modes/board'
import { findArcByLevelId } from '../data/sagaArcs'
import { TREASURE_FESTIVALS, getActiveTreasureFestival } from '../data/treasureFestival'
import { isModeStageId } from '../data/modes/modeIds'
import { LEVELS } from '../data/levels'
import { grantModeVictory, recordModeDefeat, type BattleEnd, type ModeNote } from './modeHandlers'
import { useMetaStore } from './useMetaStore'

/** Lo otorgado de verdad en la última victoria (specs/049 FR-024). No se guarda. */
export interface BattleSummary {
  coins: number
  treasureIds: string[]
  catIds: string[]
  items: { itemId: string; count: number }[]
  arcIds: string[]
  treasureSetIds: string[]
  /** specs/066: créditos de Cápsula y NP ganados (modos, retos). */
  credits: number
  np: number
  /** specs/066: líneas propias del modo (récord, piso, estrellas…). */
  notes: ModeNote[]
}

const added = (before: string[], after: string[]) => after.filter((id) => !before.includes(id))

/** Otorga la victoria con las reglas de siempre y devuelve la diferencia entre antes y después. */
export function grantVictory(levelId: string | null, end: BattleEnd = { elapsedSeconds: 0, playerBase: { hp: 1, maxHp: 1 } }): BattleSummary {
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
    if (!isEventStageId(level.id) && LEVELS.some(({ id }) => id === level.id)) {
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
  // specs/066: premios y progreso propios del modo (reto, torre, estrellas…).
  const notes = level && isModeStageId(level.id) ? grantModeVictory(level.id, end) : []
  // specs/074 (Tablero): cada victoria da un dado, hasta BOARD_MAX_DICE.
  if (level && useMetaStore.getState().modes.board.dice < BOARD_MAX_DICE) {
    useMetaStore.getState().updateModes((modes) => ({ board: { ...modes.board, dice: Math.min(BOARD_MAX_DICE, modes.board.dice + 1) } }))
    notes.push({ key: 'mode.board.die' })
  }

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
    credits: after.gachaCurrency - before.gachaCurrency,
    np: after.npCurrency - before.npCurrency,
    notes,
  }
}

/** specs/066: una derrota en un modo también puede dejar progreso (récord de Supervivencia, fin de Expedición). */
export function recordDefeat(levelId: string | null, end: BattleEnd): BattleSummary | null {
  if (!isModeStageId(levelId)) return null
  const before = useMetaStore.getState()
  const notes = recordModeDefeat(levelId, end)
  const after = useMetaStore.getState()
  return {
    coins: after.currency - before.currency,
    treasureIds: [],
    catIds: [],
    items: [],
    arcIds: [],
    treasureSetIds: [],
    credits: after.gachaCurrency - before.gachaCurrency,
    np: after.npCurrency - before.npCurrency,
    notes,
  }
}
