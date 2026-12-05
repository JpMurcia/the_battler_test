import { LEVELS, type Level } from '../levels'
import { findArcByLevelId } from '../sagaArcs'
import { mergeRules, RULE_POOL } from '../stageRules'
import { modeStageId } from './modeIds'
import { localDateKey, seededRandom } from './progress'

/** specs/066 (US2). Reto del día: una etapa del Capítulo 1 con dos reglas sorteadas por la fecha. */
export const DAILY_REWARD = { currency: 600, gachaCurrency: 50 }
/** Etapas ganadas que hacen falta para abrir los retos. */
export const CHALLENGES_UNLOCK_STAGES = 3
const DAILY_BASE_REGION = 'imperio-de-los-gatos-cap1'
const DAILY_MAX_INDEX = 24

export const dailyStageId = (nowMs: number) => modeStageId('reto', localDateKey(nowMs))

export function buildDailyStage(dateKey: string): Level | undefined {
  const random = seededRandom(`reto-${dateKey}`)
  const pool = LEVELS.filter((level) => level.region === DAILY_BASE_REGION).slice(0, DAILY_MAX_INDEX)
  const base = pool[Math.floor(random() * pool.length)]
  if (!base) return undefined
  const rules = RULE_POOL.filter(({ scoreBonus }) => scoreBonus > 0)
  const first = rules[Math.floor(random() * rules.length)]
  const rest = rules.filter(({ id }) => id !== first.id)
  const second = rest[Math.floor(random() * rest.length)]
  const arcStrength = findArcByLevelId(base.id)?.enemyStrengthMultiplier ?? 1
  return {
    ...base,
    id: modeStageId('reto', dateKey),
    name: 'Reto del día',
    region: 'retos',
    enemyBaseHp: Math.round(base.enemyBaseHp * arcStrength),
    currencyReward: 0,
    costMultiplier: findArcByLevelId(base.id)?.costMultiplier,
    energyCost: 10,
    energyCostByArc: undefined,
    treasureId: undefined,
    firstVictoryUnlockCatId: undefined,
    battleItemRewards: undefined,
    zombieWave: undefined,
    rules: mergeRules({ enemyStrengthMultiplier: arcStrength }, first.rules, second.rules),
  }
}
