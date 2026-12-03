import { resolveLevel } from './events'
import { findArcByLevelId } from './sagaArcs'

/** specs/013 (FR-002/FR-003): coste de entrada por arco, o el base. Lo que se muestra y lo que se cobra (specs/049). */
export function getMissionEnergyCost(levelId: string): number {
  const level = resolveLevel(levelId)
  if (!level) return 0
  const arc = findArcByLevelId(levelId)
  return (arc && level.energyCostByArc?.[arc.id]) ?? level.energyCost
}
