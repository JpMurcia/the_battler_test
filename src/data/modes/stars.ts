import { LEVELS, type Level } from '../levels'
import { findArcByLevelId } from '../sagaArcs'
import { mergeRules } from '../stageRules'
import { modeStageId, parseModeStageId } from './modeIds'

/** specs/067. Estrellas de dificultad: la misma etapa de campaña, más dura, con premio la primera vez. */
export type StarLevel = 2 | 3
export const STAR_LEVELS: StarLevel[] = [2, 3]
export const STAR_STRENGTH: Record<StarLevel, number> = { 2: 1.3, 3: 1.6 }
/** Capítulos con estrellas (el prólogo no tiene). */
export const STAR_REGIONS = ['imperio-de-los-gatos-cap1', 'imperio-de-los-gatos-cap2', 'imperio-de-los-gatos-cap3', 'imperio-de-los-gatos-cap4']
export const STAR_NP: Record<StarLevel, number> = { 2: 2, 3: 5 }

export const starStageId = (levelId: string, star: StarLevel) => modeStageId('estrella', levelId, star)

export const hasStars = (level: Pick<Level, 'region'> | undefined) => level !== undefined && STAR_REGIONS.includes(level.region)

export function parseStarArgs(args: string[]): { base: Level; star: StarLevel } | null {
  const [levelId, raw] = args
  const star = Number(raw) as StarLevel
  const base = LEVELS.find((level) => level.id === levelId)
  return base && hasStars(base) && STAR_LEVELS.includes(star) ? { base, star } : null
}

export const starOf = (levelId: string | null) => {
  const parsed = parseModeStageId(levelId)
  return parsed?.kind === 'estrella' ? parseStarArgs(parsed.args) : null
}

/** Premio de la primera victoria con esa estrella. */
export const starReward = (base: Level, star: StarLevel) => ({ currency: base.currencyReward * star, np: STAR_NP[star] })

export function buildStarStage(args: string[]): Level | undefined {
  const parsed = parseStarArgs(args)
  if (!parsed) return undefined
  const { base, star } = parsed
  const arc = findArcByLevelId(base.id)?.enemyStrengthMultiplier ?? 1
  const strength = Math.round(arc * STAR_STRENGTH[star] * 100) / 100
  return {
    ...base,
    id: starStageId(base.id, star),
    enemyBaseHp: Math.round(base.enemyBaseHp * strength),
    currencyReward: 0,
    costMultiplier: findArcByLevelId(base.id)?.costMultiplier,
    treasureId: undefined,
    firstVictoryUnlockCatId: undefined,
    battleItemRewards: undefined,
    zombieWave: undefined,
    rules: mergeRules(base.rules, { enemyStrengthMultiplier: strength }, star === 3 ? { enemySpeedMultiplier: 1.15 } : undefined),
  }
}
