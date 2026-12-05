import { resolveLevel } from './events'
import { findArcByLevelId } from './sagaArcs'

/** specs/012 (US1/FR-002): coste de despliegue con el descuento del arco. Única regla: cobro y HUD (specs/049 FR-017).
 * specs/066: las etapas de modo no pertenecen a un arco y llevan el descuento de su etapa base. */
export function getDeployCost(baseCost: number, levelId: string | null): number {
  const multiplier = findArcByLevelId(levelId)?.costMultiplier ?? (levelId ? resolveLevel(levelId)?.costMultiplier : undefined) ?? 1
  return Math.round(baseCost * multiplier)
}
