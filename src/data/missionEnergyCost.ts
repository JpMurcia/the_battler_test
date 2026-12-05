import { applyEnergySale, ENERGY_SALES, getActiveEnergySale } from './energySale'
import { resolveLevel } from './events'
import { findArcByLevelId } from './sagaArcs'

/**
 * specs/013 (FR-002/FR-003): coste de entrada por arco, o el base. Lo que se muestra y lo que se cobra (specs/049).
 * specs/062 (FR-002): con la Jornada de Energía activa, rebajado.
 */
export function getMissionEnergyCost(levelId: string, nowMs = Date.now()): number {
  const level = resolveLevel(levelId)
  if (!level) return 0
  const arc = findArcByLevelId(levelId)
  const base = (arc && level.energyCostByArc?.[arc.id]) ?? level.energyCost
  return applyEnergySale(base, getActiveEnergySale(ENERGY_SALES, nowMs))
}
