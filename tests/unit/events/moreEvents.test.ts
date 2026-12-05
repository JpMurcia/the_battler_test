import { describe, expect, it, vi } from 'vitest'
import { applyEnergySale, ENERGY_SALES, getActiveEnergySale } from '../../../src/data/energySale'
import { EVENT_BANNERS, isEventActive } from '../../../src/data/events'
import { IMPERIO_CAP1_LEVELS } from '../../../src/data/levels'
import { getMissionEnergyCost } from '../../../src/data/missionEnergyCost'
import { localizeContent } from '../../../src/i18n/content'
import { getEntryBlock } from '../../../src/state/stageEntry'
import { playStage, referenceTeam } from '../balance/campaign'

/** Hora local. 2026-12-09 es miércoles; 2026-12-10, jueves. */
const at = (y: number, m: number, d: number, h = 12) => new Date(y, m - 1, d, h).getTime()
const banner = (id: string) => EVENT_BANNERS.find((candidate) => candidate.id === id)!
const NEW_EVENTS = ['evento-ruta-de-suministros', 'evento-desafio-del-coloso', 'evento-noche-de-faroles', 'evento-festival-de-primavera']

describe('specs/062 — Jornada de Energía', () => {
  const wednesday = at(2026, 12, 9)
  const thursday = at(2026, 12, 10)
  const stage = IMPERIO_CAP1_LEVELS[40]

  it('los miércoles entrar cuesta la mitad, redondeando hacia arriba; el resto de días, lo de siempre', () => {
    expect(getActiveEnergySale(ENERGY_SALES, wednesday)?.id).toBe('jornada-de-energia')
    expect(getActiveEnergySale(ENERGY_SALES, thursday)).toBeUndefined()
    expect(getMissionEnergyCost(stage.id, thursday)).toBe(19)
    expect(getMissionEnergyCost(stage.id, wednesday)).toBe(10)
  })

  it('una etapa nunca sale gratis', () => {
    expect(applyEnergySale(1, ENERGY_SALES[0])).toBe(1)
  })

  it('lo que bloquea la entrada usa el mismo coste rebajado', () => {
    const energy = { current: 12, regenPerSecond: 0 }
    expect(getEntryBlock(stage.id, 999, energy, wednesday)).toBeNull()
    expect(getEntryBlock(stage.id, 999, energy, thursday)).toMatchObject({ kind: 'energy', missing: 7 })
  })
})

describe('specs/062 — etapas nuevas: calendario', () => {
  it('cada una abre en sus días', () => {
    expect(isEventActive(banner('evento-ruta-de-suministros'), at(2026, 12, 10))).toBe(true)
    expect(isEventActive(banner('evento-ruta-de-suministros'), at(2026, 12, 9))).toBe(false)
    expect(isEventActive(banner('evento-desafio-del-coloso'), at(2027, 2, 28))).toBe(true)
    expect(isEventActive(banner('evento-desafio-del-coloso'), at(2027, 2, 24))).toBe(false)
    expect(isEventActive(banner('evento-noche-de-faroles'), at(2027, 10, 31, 23))).toBe(true)
    expect(isEventActive(banner('evento-noche-de-faroles'), at(2027, 11, 1))).toBe(false)
    expect(isEventActive(banner('evento-festival-de-primavera'), at(2027, 3, 20))).toBe(true)
  })

  it('las etapas mensuales no se pisan entre sí', () => {
    const monthly = EVENT_BANNERS.filter((entry) => entry.recurrence?.some((rule) => rule.kind === 'monthly'))
    for (let d = 1; d <= 31; d += 1) expect(monthly.filter((entry) => isEventActive(entry, at(2027, 1, d))).length).toBeLessThanOrEqual(1)
  })

  it('ids, tesoros y nombres en los cuatro idiomas', () => {
    const stages = EVENT_BANNERS.map((entry) => entry.specialStage)
    expect(new Set(stages.map((s) => s.id)).size).toBe(stages.length)
    const treasures = stages.flatMap((s) => (s.treasureId ? [s.treasureId] : []))
    expect(new Set(treasures).size).toBe(treasures.length)
    for (const id of NEW_EVENTS) {
      for (const text of [banner(id).name, banner(id).specialStage.name, 'Jornada de Energía']) {
        for (const locale of ['en', 'zh', 'fr'] as const) expect(localizeContent(text, locale), `${text} ${locale}`).not.toBe(text)
      }
    }
  })

  it('Ruta de Suministros da objetos de batalla en cada victoria', () => {
    expect(banner('evento-ruta-de-suministros').specialStage.battleItemRewards?.length).toBeGreaterThan(0)
  })
})

/** FR-003: equipos de referencia del Capítulo 1 (`051`). */
describe('specs/062 — etapas nuevas: simulación', () => {
  const play = (id: string, stageIndex: number, catLevel: number) => {
    let seed = 62
    const random = vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 48271) % 2147483647) / 2147483647)
    const result = playStage(banner(id).specialStage, catLevel, referenceTeam(IMPERIO_CAP1_LEVELS[stageIndex]))
    random.mockRestore()
    return result.won
  }

  it('Ruta de Suministros se gana desde el principio', () => {
    expect(play('evento-ruta-de-suministros', 8, 1)).toBe(true)
  }, 30_000)

  it('Noche de Faroles y Festival de Primavera, a mitad del Capítulo 1', () => {
    expect(play('evento-noche-de-faroles', 20, 6)).toBe(true)
    expect(play('evento-festival-de-primavera', 20, 6)).toBe(true)
    expect(play('evento-nieve-de-cascabel', 20, 6)).toBe(true) // specs/075
  }, 30_000)

  it('el Desafío del Coloso pide el equipo del último tramo del Capítulo 1', () => {
    expect(play('evento-desafio-del-coloso', 20, 7)).toBe(false)
    expect(play('evento-desafio-del-coloso', 32, 9)).toBe(true)
  }, 60_000)
})
