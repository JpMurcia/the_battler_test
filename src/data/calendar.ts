/**
 * specs/061 (FR-001). Calendario de eventos: ventanas fijas (`timeWindows`, specs/014 y 032) y reglas que se repiten
 * cada semana, mes o año, en la hora local del dispositivo. Funciones puras: reciben `nowMs`.
 */

export interface EventTimeWindow {
  startMs: number
  endMs: number
}

/** Días completos, de 00:00 a 00:00 locales. `days`: 0 = domingo … 6 = sábado. `month`: 1 = enero. */
export type Recurrence =
  | { kind: 'weekly'; days: number[] }
  | { kind: 'monthly'; fromDay: number; toDay: number }
  | { kind: 'yearly'; month: number; fromDay: number; toDay: number }

export interface EventSchedule {
  timeWindows: EventTimeWindow[]
  /** specs/061. Ausente = solo ventanas fijas (comportamiento previo). */
  recurrence?: Recurrence[]
}

/** Un evento que dura un día como mucho un año: tope de días que se recorren buscando el borde de una ventana. */
const MAX_SCAN_DAYS = 400

const startOfDay = (ms: number) => {
  const date = new Date(ms)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}
const addDays = (date: Date, days: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

export function matchesDay(rule: Recurrence, date: Date): boolean {
  const day = date.getDate()
  switch (rule.kind) {
    case 'weekly':
      return rule.days.includes(date.getDay())
    case 'monthly':
      return day >= rule.fromDay && day <= rule.toDay
    case 'yearly':
      return date.getMonth() + 1 === rule.month && day >= rule.fromDay && day <= rule.toDay
  }
}

const anyMatch = (rules: Recurrence[], date: Date) => rules.some((rule) => matchesDay(rule, date))

/** Ventana recurrente que contiene el día de `dayStart`, uniendo días seguidos (sábado + domingo = una sola ventana). */
function recurringWindowOn(rules: Recurrence[], dayStart: Date): EventTimeWindow | undefined {
  if (!anyMatch(rules, dayStart)) return undefined
  let first = dayStart
  for (let i = 0; i < MAX_SCAN_DAYS && anyMatch(rules, addDays(first, -1)); i += 1) first = addDays(first, -1)
  let last = dayStart
  for (let i = 0; i < MAX_SCAN_DAYS && anyMatch(rules, addDays(last, 1)); i += 1) last = addDays(last, 1)
  return { startMs: first.getTime(), endMs: addDays(last, 1).getTime() }
}

/** Ventana en curso, o `undefined`. Las fijas tienen prioridad. */
export function getActiveWindow(schedule: EventSchedule, nowMs: number): EventTimeWindow | undefined {
  const fixed = schedule.timeWindows.find(({ startMs, endMs }) => nowMs >= startMs && nowMs < endMs)
  if (fixed) return fixed
  return schedule.recurrence?.length ? recurringWindowOn(schedule.recurrence, startOfDay(nowMs)) : undefined
}

/** Próxima ventana que empieza después de `nowMs` (sin contar la que esté en curso), o `undefined`. */
export function getNextWindow(schedule: EventSchedule, nowMs: number): EventTimeWindow | undefined {
  const candidates = schedule.timeWindows.filter(({ startMs }) => startMs > nowMs)
  const rules = schedule.recurrence ?? []
  if (rules.length) {
    const current = recurringWindowOn(rules, startOfDay(nowMs))
    let day = current ? new Date(current.endMs) : addDays(startOfDay(nowMs), 1)
    for (let i = 0; i < MAX_SCAN_DAYS; i += 1, day = addDays(day, 1)) {
      if (anyMatch(rules, day)) {
        candidates.push(recurringWindowOn(rules, day)!)
        break
      }
    }
  }
  return candidates.sort((a, b) => a.startMs - b.startMs)[0]
}
