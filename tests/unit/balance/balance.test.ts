import { beforeAll, describe, expect, it, vi } from 'vitest'
import { CATS, getEffectiveCatStats } from '../../../src/data/cats'
import { EVENT_BANNERS } from '../../../src/data/events'
import { IMPERIO_CAP1_LEVELS, LEVELS } from '../../../src/data/levels'
import { findArcByLevelId } from '../../../src/data/sagaArcs'
import { isTalentEligible } from '../../../src/data/talents'
import { effectiveLevelOf, getLevelMultiplier, nextCapStep, upgradeCapOf, upgradeCost } from '../../../src/data/unitLevels'
import { getAllies, isEnemyOnly } from '../../../src/data/unitRoster'
import { useGameStore } from '../../../src/state/useGameStore'
import { useMetaStore } from '../../../src/state/useMetaStore'
import { EARLY_ENEMIES } from '../../../src/game/cats/enemiesEarly'
import { SEA_ENEMIES } from '../../../src/game/cats/enemiesSea'
import { BOSS_LEVEL, playStage, segmentOf, waveHp } from './campaign'

const ARC2 = 'arco-2-imperio-de-los-gatos'
const CAP1 = 'arco-imperio-de-los-gatos-cap1'
const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length / 2
  return sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2
}

describe('nivel (US1)', () => {
  it('×1 a nivel 1, ×1,45 a 10, ×1,95 a 20, ×2,45 a 30; `+N` cuenta y se limita a 60', () => {
    for (const [level, multiplier] of [[1, 1], [10, 1.45], [20, 1.95], [30, 2.45]]) expect(getLevelMultiplier(level)).toBeCloseTo(multiplier)
    expect(effectiveLevelOf({ level: 10, plusLevel: 2 })).toBe(12)
    expect(effectiveLevelOf({ level: 30, plusLevel: 99 })).toBe(60)
    expect(effectiveLevelOf(undefined)).toBe(1)
  })

  it.each(getAllies().map((cat) => [cat.id, cat] as const))('%s: batalla = cálculo de la ficha y cada nivel mejora', (id, cat) => {
    for (const plusLevel of [0, 3]) {
      useMetaStore.setState({ ownedCats: { [id]: { level: 7, experienceInvested: 0, evolutionStage: 'Base', plusLevel } } })
      useGameStore.getState().startLevel('imperio-cap1-etapa-1')
      useGameStore.setState({ energy: { current: 100, max: 100, regenPerSecond: 5 } })
      expect(useGameStore.getState().deployUnit(id)).toBe(true)
      const { hp, damage } = getEffectiveCatStats(cat, 'Base', 7 + plusLevel)
      expect(useGameStore.getState().units[0]).toMatchObject({ hp, maxHp: hp, damage, speed: cat.speed })
    }
    const now = getEffectiveCatStats(cat, 'Base', 7)
    const next = getEffectiveCatStats(cat, 'Base', 8)
    expect(next.hp > now.hp && next.damage > now.damage).toBe(true)
  })
})

describe('tope y coste (US2)', () => {
  it('10, 20, 30 y 40 (specs/063), en cualquier orden de arcos', () => {
    const CAP2 = 'arco-imperio-de-los-gatos-cap2'
    expect([[], [ARC2], [CAP1], [ARC2, CAP1], [CAP2, ARC2, CAP1]].map(upgradeCapOf)).toEqual([10, 20, 30, 30, 40])
    expect(nextCapStep([])).toMatchObject({ cap: 20 })
    expect(nextCapStep([ARC2])).toMatchObject({ cap: 30, arcName: expect.stringContaining('Capítulo 1') })
    expect(nextCapStep([CAP1])).toMatchObject({ cap: 40, arcName: expect.stringContaining('Capítulo 2') })
    expect(nextCapStep([CAP1, CAP2])).toMatchObject({ cap: 50, arcName: expect.stringContaining('Capítulo 3') }) // specs/072
  })

  it('ningún nivel cuesta más que antes y llegar a 30 cuesta 24.500: ≤35 victorias con los bonos al máximo', () => {
    const costs = Array.from({ length: 29 }, (_unused, i) => upgradeCost(i + 1))
    expect(costs.every((cost, i) => cost <= (i + 1) * 100)).toBe(true)
    const total = costs.reduce((a, b) => a + b)
    expect(total).toBe(24_500)
    expect(total / (IMPERIO_CAP1_LEVELS[47].currencyReward * 1.5 * 1.15)).toBeLessThanOrEqual(35)
  })

  it('toda forma Verdadera cabe en el tope; 15 unidades la tienen y 3 llegan a talentos', () => {
    const withTrue = getAllies().filter((cat) => cat.evolutions?.true)
    expect(withTrue).toHaveLength(15)
    expect(withTrue.every((cat) => cat.evolutions!.true!.requiredLevel <= upgradeCapOf([ARC2, CAP1]))).toBe(true)
    expect(withTrue.filter((cat) => isTalentEligible('True', cat.rarity))).toHaveLength(3)
  })
})

describe('campaña (US4)', () => {
  beforeAll(() => {
    // Secuencia fija y sin repetidos: los ids de unidad la usan y no pueden coincidir.
    let seed = 51
    vi.spyOn(Math, 'random').mockImplementation(() => (seed = (seed * 48271) % 2147483647) / 2147483647)
    return () => vi.restoreAllMocks()
  })

  it.each(IMPERIO_CAP1_LEVELS.map((level, i) => [i + 1, level] as const))('etapa %i: el equipo de referencia gana', (stage, level) => {
    const result = playStage(level, stage === 48 ? BOSS_LEVEL : undefined)
    expect(result, JSON.stringify(result)).toMatchObject({ won: true })
  }, 30_000)

  it('la 48 no se gana a nivel 1', () => {
    expect(playStage(IMPERIO_CAP1_LEVELS[47], 1).won).toBe(false)
  }, 30_000)

  it('ninguna etapa baja de la mitad de la mediana del tramo anterior', () => {
    const medians = Array.from({ length: 6 }, (_unused, s) => median(IMPERIO_CAP1_LEVELS.filter((l) => segmentOf(l) === s).map(waveHp)))
    for (const level of IMPERIO_CAP1_LEVELS.slice(8)) expect(waveHp(level), level.id).toBeGreaterThanOrEqual(medians[segmentOf(level) - 1] / 2)
    expect(medians).toEqual([...medians].sort((a, b) => a - b))
  })

  it('todos los enemigos del capítulo siguen apareciendo', () => {
    const seen = new Set(IMPERIO_CAP1_LEVELS.flatMap((l) => l.enemyWave.map((e) => e.catId)))
    // specs/075 y 078: los del Archipiélago, los de evento y los de las primeras etapas salen en sus propias etapas (tests/unit/archipelago).
    const elsewhere = new Set([...SEA_ENEMIES, ...EARLY_ENEMIES].map(({ id }) => id))
    expect(CATS.filter((cat) => cat.id.startsWith('enemy-') && isEnemyOnly(cat.id) && !seen.has(cat.id) && !elsewhere.has(cat.id)).map((cat) => cat.id)).toEqual([])
  })
})

describe('unidades (US5)', () => {
  it('ningún coste efectivo supera la energía máxima de una batalla', () => {
    const battles = [...LEVELS, ...EVENT_BANNERS.map((banner) => banner.specialStage)]
    for (const level of battles) {
      const factor = findArcByLevelId(level.id)?.costMultiplier ?? 1
      for (const cat of getAllies()) expect(Math.round(cat.cost * factor), `${cat.id} en ${level.id}`).toBeLessThanOrEqual(level.maxEnergy)
    }
  })

  it('vida y daño por coste dentro de 5 y 4 veces la mediana', () => {
    const rows = getAllies().map((cat) => ({ id: cat.id, hp: cat.hp / cat.cost, dps: cat.damage / cat.attackIntervalSeconds / cat.cost }))
    const hp = median(rows.map((r) => r.hp))
    const dps = median(rows.map((r) => r.dps))
    expect(rows.filter((r) => r.hp > 5 * hp || r.dps > 4 * dps).map((r) => r.id)).toEqual([])
  })

  it('Veterano sigue siendo mejor por coste que Básico y Recluta', () => {
    const dps = (id: string) => {
      const cat = CATS.find((c) => c.id === id)!
      return cat.damage / cat.attackIntervalSeconds / cat.cost
    }
    expect(dps('cat-veterano')).toBeGreaterThan(Math.max(dps('basic-cat'), dps('cat-recluta')))
  })
})
