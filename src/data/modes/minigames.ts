import { LEVELS, type Level } from '../levels'
import { findArcByLevelId } from '../sagaArcs'
import { mergeRules, type StageRules } from '../stageRules'
import { modeStageId } from './modeIds'
import { seededRandom } from './progress'

/** specs/074. Minijuegos: Cinta transportadora y Puzles felinos. El Tablero está en `board.ts`. */
const BASE_REGION = 'imperio-de-los-gatos-cap1'
const cap1 = () => LEVELS.filter((level) => level.region === BASE_REGION)

function fromBase(base: Level, id: string, region: string, rules: StageRules, energyCost: number): Level {
  const arc = findArcByLevelId(base.id)?.enemyStrengthMultiplier ?? 1
  return {
    ...base,
    id,
    region,
    enemyBaseHp: Math.round(base.enemyBaseHp * arc),
    currencyReward: 0,
    costMultiplier: findArcByLevelId(base.id)?.costMultiplier,
    energyCost,
    energyCostByArc: undefined,
    treasureId: undefined,
    firstVictoryUnlockCatId: undefined,
    battleItemRewards: undefined,
    zombieWave: undefined,
    rules: mergeRules({ enemyStrengthMultiplier: arc }, rules),
  }
}

// — Cinta transportadora —
export const CONVEYOR_STAGES = 6
export const CONVEYOR_CATS = ['basic-cat', 'tank-cat', 'speed-cat', 'heavy-cat', 'solar-cat', 'frost-cat', 'knockback-cat', 'triple-strike-cat']
export const conveyorStageId = (index: number) => modeStageId('cinta', index)
/** Nivel de los gatos de la cinta: sube con la etapa. */
export const conveyorLevel = (index: number) => 8 + index * 3
export const CONVEYOR_REWARD = { currency: 800, gachaCurrency: 30 }

export function buildConveyorStage([raw]: string[]): Level | undefined {
  const index = Number(raw)
  if (!Number.isInteger(index) || index < 1 || index > CONVEYOR_STAGES) return undefined
  const base = cap1()[(index - 1) * 8 + 3]
  if (!base) return undefined
  return fromBase(base, conveyorStageId(index), 'cinta', {
    conveyor: { catIds: CONVEYOR_CATS, intervalSeconds: 4, maxCards: 5 },
    fixedTeam: { catIds: CONVEYOR_CATS, level: conveyorLevel(index) },
  }, 10)
}

// — Puzles —
export const PUZZLE_COUNT = 20
export const PUZZLE_CATS = ['basic-cat', 'tank-cat', 'speed-cat', 'heavy-cat', 'solar-cat', 'frost-cat', 'weaken-cat', 'slow-cat', 'knockback-cat', 'triple-strike-cat', 'shield-cat', 'dodge-cat']
export const puzzleStageId = (index: number) => modeStageId('puzle', index)

/** Equipo de 4 gatos fijo por puzle: siempre un muro y un atacante fuerte, y dos sorteados. */
export function puzzleTeam(index: number): string[] {
  const random = seededRandom(`puzle-${index}`)
  const pool = PUZZLE_CATS.filter((id) => id !== 'tank-cat' && id !== 'heavy-cat')
  const team: string[] = ['tank-cat', 'heavy-cat']
  while (team.length < 4) team.push(...pool.splice(Math.floor(random() * pool.length), 1))
  return team
}

export const puzzleLevel = (index: number) => 6 + index * 2

export function buildPuzzleStage([raw]: string[]): Level | undefined {
  const index = Number(raw)
  if (!Number.isInteger(index) || index < 1 || index > PUZZLE_COUNT) return undefined
  const base = cap1()[Math.round(((index - 1) * 43) / (PUZZLE_COUNT - 1))]
  if (!base) return undefined
  return fromBase(base, puzzleStageId(index), 'puzle', {
    fixedTeam: { catIds: puzzleTeam(index), level: puzzleLevel(index) },
    maxDeployed: index % 2 === 0 ? 4 : undefined,
    noCannon: true,
    startEnergyFull: true,
  }, 5)
}

/** 3 estrellas con ≥ 90 % de base, 2 con ≥ 50 %, 1 si se gana. */
export const puzzleStars = (baseHpRatio: number) => (baseHpRatio >= 0.9 ? 3 : baseHpRatio >= 0.5 ? 2 : 1)
