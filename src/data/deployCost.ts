import { findArcByLevelId } from './sagaArcs'

/** specs/012 (US1/FR-002): coste de despliegue con el descuento del arco. Única regla: cobro y HUD (specs/049 FR-017). */
export function getDeployCost(baseCost: number, levelId: string | null): number {
  return Math.round(baseCost * (findArcByLevelId(levelId)?.costMultiplier ?? 1))
}
