import { LEVELS, type Level } from '../levels'
import { findArcByLevelId } from '../sagaArcs'
import { mergeRules, RULE_POOL } from '../stageRules'
import { modeStageId } from './modeIds'
import { seededRandom } from './progress'

/** specs/068. Torre Felina: 30 pisos sin energía, con etapas del Capítulo 1 cada vez más duras. */
export const TOWER_FLOORS = 30
const TOWER_BASE_REGION = 'imperio-de-los-gatos-cap1'

export const towerStageId = (floor: number) => modeStageId('torre', floor)

/** Premio de la primera vez en cada piso; cada 5 pisos, uno grande. */
export function towerReward(floor: number): { currency: number; np?: number; gachaCurrency?: number } {
  const big = floor % 5 === 0
  return {
    currency: 200 + floor * 30,
    ...(big ? { np: floor === TOWER_FLOORS ? 10 : 3, gachaCurrency: floor === TOWER_FLOORS ? 300 : 100 } : {}),
  }
}

export function buildTowerStage([raw]: string[]): Level | undefined {
  const floor = Number(raw)
  if (!Number.isInteger(floor) || floor < 1 || floor > TOWER_FLOORS) return undefined
  const pool = LEVELS.filter((level) => level.region === TOWER_BASE_REGION)
  const base = pool[Math.min(pool.length - 1, Math.round(((floor - 1) * (pool.length - 1)) / (TOWER_FLOORS - 1)))]
  if (!base) return undefined
  const arc = findArcByLevelId(base.id)?.enemyStrengthMultiplier ?? 1
  const strength = Math.round(arc * (1 + (floor - 1) * 0.01) * 100) / 100
  // Cada 3 pisos, una regla sorteada (la misma siempre para ese piso).
  const twists = RULE_POOL.filter(({ scoreBonus }) => scoreBonus > 0)
  const twist = floor % 3 === 0 ? twists[Math.floor(seededRandom(`torre-${floor}`)() * twists.length)] : undefined
  return {
    ...base,
    id: towerStageId(floor),
    name: base.name,
    region: 'torre',
    enemyBaseHp: Math.round(base.enemyBaseHp * strength),
    currencyReward: 0,
    costMultiplier: findArcByLevelId(base.id)?.costMultiplier,
    energyCost: 0,
    energyCostByArc: undefined,
    treasureId: undefined,
    firstVictoryUnlockCatId: undefined,
    battleItemRewards: undefined,
    zombieWave: undefined,
    rules: mergeRules({ enemyStrengthMultiplier: strength }, twist?.rules),
  }
}
