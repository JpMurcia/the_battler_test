import { describe, expect, it } from 'vitest'
import { LANE_LENGTH, stepSimulation, type SimState } from '../../../src/engine/simulation'
import type { BattleUnit } from '../../../src/engine/types'

const state = (overrides: Partial<SimState> = {}): SimState => ({
  status: 'InProgress',
  levelId: 'level-1',
  energy: { current: 0, max: 100, regenPerSecond: 5 },
  playerBase: { hp: 1000, maxHp: 1000 },
  enemyBase: { hp: 1000, maxHp: 1000 },
  units: [],
  deployCooldowns: {},
  elapsedSeconds: 0,
  enemiesSpawnedCount: 99,
  laneLength: LANE_LENGTH,
  unitSpeedMultiplier: 1,
  bossBarrierActive: false,
  ...overrides,
})

const enemy = (overrides: Partial<BattleUnit> = {}): BattleUnit => ({
  instanceId: 'e1',
  catId: 'boss',
  team: 'Enemy',
  x: 200,
  width: 16,
  hp: 40,
  maxHp: 100,
  damage: 10,
  attackIntervalSeconds: 1,
  attackCooldownRemaining: 0,
  speed: 10,
  state: 'Moving',
  ...overrides,
})

describe('specs/066 — reglas en el motor', () => {
  it('sin límite de tiempo la partida sigue; con límite, al llegar se pierde', () => {
    expect(stepSimulation(state({ elapsedSeconds: 500 }), 0.1).status).toBe('InProgress')
    expect(stepSimulation(state({ elapsedSeconds: 119.95, timeLimitSeconds: 120 }), 0.1).status).toBe('Defeat')
  })

  it('el jefe se enfurece una sola vez por fase al bajar de su umbral', () => {
    const enrage = [{ catId: 'boss', atHpPercent: 50, damageMultiplier: 2, speedMultiplier: 1.5 }]
    const once = stepSimulation(state({ units: [enemy()], enrage }), 0.01)
    const boss = once.units.find((unit) => unit.instanceId === 'e1')!
    expect(boss.damage).toBe(20)
    expect(boss.speed).toBe(15)
    const twice = stepSimulation(once, 0.01).units.find((unit) => unit.instanceId === 'e1')!
    expect(twice.damage).toBe(20)
  })

  it('por encima del umbral no cambia', () => {
    const enrage = [{ catId: 'boss', atHpPercent: 30, damageMultiplier: 2, speedMultiplier: 1 }]
    const boss = stepSimulation(state({ units: [enemy()], enrage }), 0.01).units.find((unit) => unit.instanceId === 'e1')!
    expect(boss.damage).toBe(10)
  })
})
