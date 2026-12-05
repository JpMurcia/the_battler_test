import { getActiveWindow, type EventSchedule } from './calendar'

/**
 * specs/032-festival-de-tesoros. Catálogo puro de festivales de moneda — mismo tipo `EventTimeWindow`
 * que `EVENT_BANNERS` (specs/014), sin `specialStage` propia (no añade ningún nivel jugable nuevo).
 * Adapta el "Festival de Tesoro" del manual (§9.8, duplica probabilidad de tesoro) a un multiplicador
 * de moneda de victoria, porque este proyecto otorga tesoro garantizado sin probabilidad (spec.md Assumptions).
 */

export interface TreasureFestival extends EventSchedule {
  id: string
  name: string
  currencyMultiplier: number
}

/** specs/061: fines de semana ×2 y aniversario (1–7 de diciembre) ×3, en hora local. */
export const TREASURE_FESTIVALS: TreasureFestival[] = [
  {
    id: 'festival-tesoros-fin-de-semana',
    name: 'Festival de Tesoros',
    currencyMultiplier: 2,
    timeWindows: [],
    recurrence: [{ kind: 'weekly', days: [6, 0] }],
  },
  {
    id: 'aniversario-felino',
    name: 'Aniversario Felino',
    currencyMultiplier: 3,
    timeWindows: [],
    recurrence: [{ kind: 'yearly', month: 12, fromDay: 1, toDay: 7 }],
  },
]

/**
 * Recibe el catálogo como parámetro (no lee `TREASURE_FESTIVALS` internamente) para quedar testeable con fixtures propias.
 * specs/061 FR-003: si coinciden varios, gana el de mayor multiplicador (no se acumulan).
 */
export function getActiveTreasureFestival(festivals: TreasureFestival[], nowMs: number): TreasureFestival | undefined {
  return festivals
    .filter((festival) => getActiveWindow(festival, nowMs))
    .reduce<TreasureFestival | undefined>((best, festival) => (!best || festival.currencyMultiplier > best.currencyMultiplier ? festival : best), undefined)
}

/** Milisegundos hasta que termine la ventana activa que contiene a `nowMs` — 0 si ninguna lo contiene. */
export function getFestivalTimeRemainingMs(festival: TreasureFestival, nowMs: number): number {
  const activeWindow = getActiveWindow(festival, nowMs)
  return activeWindow ? activeWindow.endMs - nowMs : 0
}
