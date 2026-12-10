import { getActiveWindow, type EventSchedule } from './calendar'

/** specs/062 (US1). Rebaja de la energía de misión que cuesta entrar a una etapa, con el calendario de la `061`. */
export interface EnergySale extends EventSchedule {
  id: string
  name: string
  /** 0.5 = la mitad. */
  energyCostMultiplier: number
}

export const ENERGY_SALES: EnergySale[] = [
  {
    id: 'jornada-de-energia',
    name: 'Jornada de Energía',
    energyCostMultiplier: 0.5,
    timeWindows: [],
    recurrence: [{ kind: 'weekly', days: [3] }],
  },
]

/** FR-001: si coinciden varias, gana la rebaja mayor (el multiplicador más bajo). */
export function getActiveEnergySale(sales: EnergySale[], nowMs: number): EnergySale | undefined {
  return sales
    .filter((sale) => getActiveWindow(sale, nowMs))
    .reduce<EnergySale | undefined>((best, sale) => (!best || sale.energyCostMultiplier < best.energyCostMultiplier ? sale : best), undefined)
}

/** Redondeo hacia arriba y mínimo 1: una etapa nunca sale gratis. */
export function applyEnergySale(cost: number, sale: EnergySale | undefined): number {
  if (!sale || cost <= 0) return cost
  return Math.max(1, Math.ceil(cost * sale.energyCostMultiplier))
}
