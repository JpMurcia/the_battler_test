import { describe, expect, it, vi } from 'vitest'
import { getActiveWindow, getNextWindow, type EventSchedule } from '../../../src/data/calendar'
import { EVENT_BANNERS, isEventActive } from '../../../src/data/events'
import { IMPERIO_CAP1_LEVELS } from '../../../src/data/levels'
import { getActiveTreasureFestival, TREASURE_FESTIVALS } from '../../../src/data/treasureFestival'
import { playStage, referenceTeam } from '../balance/campaign'

/** Hora local, como la ve el jugador. */
const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).getTime()
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d).getTime()

const weekend: EventSchedule = { timeWindows: [], recurrence: [{ kind: 'weekly', days: [6, 0] }] }
const monthly: EventSchedule = { timeWindows: [], recurrence: [{ kind: 'monthly', fromDay: 1, toDay: 10 }] }
const yearly: EventSchedule = { timeWindows: [], recurrence: [{ kind: 'yearly', month: 12, fromDay: 1, toDay: 7 }] }

describe('specs/061 — calendario de eventos', () => {
  it('el fin de semana es una sola ventana de sábado 00:00 a lunes 00:00', () => {
    // 2026-12-05 es sábado.
    expect(getActiveWindow(weekend, at(2026, 12, 6))).toEqual({ startMs: day(2026, 12, 5), endMs: day(2026, 12, 7) })
    expect(getActiveWindow(weekend, at(2026, 12, 4))).toBeUndefined()
    expect(getActiveWindow(weekend, day(2026, 12, 7))).toBeUndefined()
  })

  it('la próxima ventana empieza después de la actual', () => {
    expect(getNextWindow(weekend, at(2026, 12, 4))).toEqual({ startMs: day(2026, 12, 5), endMs: day(2026, 12, 7) })
    expect(getNextWindow(weekend, at(2026, 12, 5))?.startMs).toBe(day(2026, 12, 12))
  })

  it('mensual: días 1–10 de cada mes, también al cambiar de año', () => {
    expect(getActiveWindow(monthly, at(2027, 1, 10, 23))).toEqual({ startMs: day(2027, 1, 1), endMs: day(2027, 1, 11) })
    expect(getActiveWindow(monthly, at(2027, 1, 11))).toBeUndefined()
    expect(getNextWindow(monthly, at(2026, 12, 20))).toEqual({ startMs: day(2027, 1, 1), endMs: day(2027, 1, 11) })
  })

  it('anual: del 1 al 7 de diciembre; la siguiente es el año próximo', () => {
    expect(getActiveWindow(yearly, at(2026, 12, 4))?.endMs).toBe(day(2026, 12, 8))
    expect(getNextWindow(yearly, at(2026, 12, 4))?.startMs).toBe(day(2027, 12, 1))
  })

  it('las ventanas fijas siguen funcionando y tienen prioridad', () => {
    const fixed: EventSchedule = { ...weekend, timeWindows: [{ startMs: 100, endMs: 200 }] }
    expect(getActiveWindow(fixed, 150)).toEqual({ startMs: 100, endMs: 200 })
    expect(getNextWindow({ timeWindows: [{ startMs: 100, endMs: 200 }] }, 50)).toEqual({ startMs: 100, endMs: 200 })
    expect(getNextWindow({ timeWindows: [{ startMs: 100, endMs: 200 }] }, 150)).toBeUndefined()
  })

  it('el catálogo real nunca se queda vacío: cada evento vuelve dentro de un año', () => {
    for (const nowMs of [at(2026, 12, 31), at(2030, 2, 28), at(2040, 7, 16)]) {
      for (const entry of [...EVENT_BANNERS, ...TREASURE_FESTIVALS]) expect(getActiveWindow(entry, nowMs) ?? getNextWindow(entry, nowMs), entry.id).toBeDefined()
    }
  })

  it('las etapas mensuales nunca coinciden', () => {
    const monthly = EVENT_BANNERS.filter((banner) => banner.recurrence?.some((rule) => rule.kind === 'monthly'))
    for (let d = 1; d <= 31; d += 1) expect(monthly.filter((banner) => isEventActive(banner, at(2027, 1, d))).length).toBeLessThanOrEqual(1)
  })

  it('en el aniversario un fin de semana paga ×3, no ×6', () => {
    expect(getActiveTreasureFestival(TREASURE_FESTIVALS, at(2026, 12, 5))?.currencyMultiplier).toBe(3)
    expect(getActiveTreasureFestival(TREASURE_FESTIVALS, at(2026, 12, 12))?.currencyMultiplier).toBe(2)
    expect(getActiveTreasureFestival(TREASURE_FESTIVALS, at(2026, 12, 9))).toBeUndefined()
  })
})

describe('specs/061 — Noche de Luna Felina', () => {
  it('se gana con el equipo de mitad del Capítulo 1 a nivel 6', () => {
    let seed = 61
    const random = vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 48271) % 2147483647) / 2147483647)
    const stage = EVENT_BANNERS.find((banner) => banner.id === 'evento-luna-felina')!.specialStage
    const team = referenceTeam(IMPERIO_CAP1_LEVELS[20])
    expect(playStage(stage, 6, team).won).toBe(true)
    random.mockRestore()
  }, 30_000)
})
