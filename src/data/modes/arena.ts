import { LEVELS, type Level } from '../levels'
import { findArcByLevelId } from '../sagaArcs'
import { mergeRules, RULE_POOL } from '../stageRules'
import { modeStageId } from './modeIds'
import { seededRandom } from './progress'

/** specs/070 (US1). Arena semanal: una etapa por semana y modificadores elegidos; más riesgo, más puntos. */
const ARENA_REGION = 'imperio-de-los-gatos-cap1'
export const ARENA_BASE_POINTS = 1000

export const arenaStageId = (weekKey: string, ruleIds: string[]) => modeStageId('arena', weekKey, [...ruleIds].sort().join('+') || '-')

export const parseArenaRules = (raw: string | undefined) => (raw && raw !== '-' ? raw.split('+').filter((id) => RULE_POOL.some((rule) => rule.id === id)) : [])

/** Multiplicador de puntos por los modificadores (nunca por debajo de 0,5). */
export const arenaMultiplier = (ruleIds: string[]) => Math.max(0.5, Math.round((1 + ruleIds.reduce((sum, id) => sum + (RULE_POOL.find((rule) => rule.id === id)?.scoreBonus ?? 0), 0)) * 100) / 100)

/** Puntos: base × modificadores × vida de base que queda × rapidez. */
export function arenaScore(ruleIds: string[], elapsedSeconds: number, baseHpRatio: number): number {
  const speed = Math.min(1.5, Math.max(0.5, 1.5 - elapsedSeconds / 300))
  return Math.round(ARENA_BASE_POINTS * arenaMultiplier(ruleIds) * (0.5 + 0.5 * Math.max(0, Math.min(1, baseHpRatio))) * speed)
}

export function arenaBaseLevel(weekKey: string): Level | undefined {
  const pool = LEVELS.filter((level) => level.region === ARENA_REGION)
  const random = seededRandom(`arena-${weekKey}`)
  return pool[Math.floor(random() * pool.length)]
}

export function buildArenaStage([weekKey, raw]: string[]): Level | undefined {
  const base = weekKey ? arenaBaseLevel(weekKey) : undefined
  if (!base) return undefined
  const ruleIds = parseArenaRules(raw)
  const arc = findArcByLevelId(base.id)?.enemyStrengthMultiplier ?? 1
  return {
    ...base,
    id: arenaStageId(weekKey, ruleIds),
    region: 'arena',
    enemyBaseHp: Math.round(base.enemyBaseHp * arc),
    currencyReward: 0,
    costMultiplier: findArcByLevelId(base.id)?.costMultiplier,
    energyCost: 15,
    energyCostByArc: undefined,
    treasureId: undefined,
    firstVictoryUnlockCatId: undefined,
    battleItemRewards: undefined,
    zombieWave: undefined,
    rules: mergeRules({ enemyStrengthMultiplier: arc }, ...ruleIds.map((id) => RULE_POOL.find((rule) => rule.id === id)?.rules)),
  }
}
