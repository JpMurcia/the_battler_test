import { LEVELS, type Level } from '../levels'
import { findArcByLevelId } from '../sagaArcs'
import { mergeRules, type StageRules } from '../stageRules'
import { modeStageId } from './modeIds'
import { seededRandom, type ExpeditionRun } from './progress'

/**
 * specs/073. Travesía (roguelite): 8 etapas seguidas; tras cada victoria se elige 1 de 3 bendiciones que duran
 * todo el recorrido. Perder termina la Travesía. Las bendiciones van en el id: la etapa no depende del estado.
 */
export const EXPEDITION_STAGES = 8
export const EXPEDITION_ENTRY_COST = 15
const BASE_REGION = 'imperio-de-los-gatos-cap1'

export interface Blessing {
  id: string
  rules: StageRules
}

export const BLESSINGS: Blessing[] = [
  { id: 'claws', rules: { playerDamageMultiplier: 1.2 } },
  { id: 'fur', rules: { playerHpMultiplier: 1.25 } },
  { id: 'catnip', rules: { energyRegenMultiplier: 1.25 } },
  { id: 'breakfast', rules: { startEnergyFull: true } },
  { id: 'gunpowder', rules: { cannonRechargeMultiplier: 0.7 } },
  { id: 'walls', rules: { playerBaseHpMultiplier: 1.5 } },
  { id: 'mud', rules: { enemySpeedMultiplier: 0.85 } },
  { id: 'fear', rules: { enemyStrengthMultiplier: 0.9 } },
]

export const blessingOf = (id: string) => BLESSINGS.find((blessing) => blessing.id === id)

export const expeditionStageId = (run: Pick<ExpeditionRun, 'seed' | 'stage' | 'blessingIds'>) => modeStageId('expedicion', run.seed, run.stage, run.blessingIds.join('+') || '-')

export function parseExpeditionArgs([seed, stage, blessings]: string[]): { seed: number; stage: number; blessingIds: string[] } | null {
  const run = { seed: Number(seed), stage: Number(stage), blessingIds: blessings && blessings !== '-' ? blessings.split('+').filter((id) => blessingOf(id)) : [] }
  return Number.isInteger(run.seed) && Number.isInteger(run.stage) && run.stage >= 0 && run.stage < EXPEDITION_STAGES ? run : null
}

/** Tres bendiciones que aún no se tienen, sorteadas con la semilla y la etapa. */
export function blessingOffer(run: Pick<ExpeditionRun, 'seed' | 'stage' | 'blessingIds'>): string[] {
  const random = seededRandom(`travesia-${run.seed}-${run.stage}`)
  const pool = BLESSINGS.filter(({ id }) => !run.blessingIds.includes(id)).map(({ id }) => id)
  const offer: string[] = []
  while (offer.length < 3 && pool.length) offer.push(...pool.splice(Math.floor(random() * pool.length), 1))
  return offer
}

/** Premio por etapa ganada; la última paga el gran premio. */
export const expeditionReward = (stage: number) => (stage === EXPEDITION_STAGES - 1 ? { currency: 3000, np: 5, gachaCurrency: 150 } : { currency: 300 * (stage + 1) })

export function buildExpeditionStage(args: string[]): Level | undefined {
  const run = parseExpeditionArgs(args)
  if (!run) return undefined
  const pool = LEVELS.filter((level) => level.region === BASE_REGION)
  const span = Math.floor(pool.length / EXPEDITION_STAGES)
  const random = seededRandom(`travesia-${run.seed}-etapa-${run.stage}`)
  const base = pool[run.stage * span + Math.floor(random() * span)]
  if (!base) return undefined
  const arc = findArcByLevelId(base.id)?.enemyStrengthMultiplier ?? 1
  const strength = Math.round(arc * (1 + run.stage * 0.05) * 100) / 100
  return {
    ...base,
    id: expeditionStageId(run),
    region: 'travesia',
    enemyBaseHp: Math.round(base.enemyBaseHp * strength),
    currencyReward: 0,
    costMultiplier: findArcByLevelId(base.id)?.costMultiplier,
    energyCost: run.stage === 0 ? EXPEDITION_ENTRY_COST : 0,
    energyCostByArc: undefined,
    treasureId: undefined,
    firstVictoryUnlockCatId: undefined,
    battleItemRewards: undefined,
    zombieWave: undefined,
    rules: mergeRules({ enemyStrengthMultiplier: strength }, ...run.blessingIds.map((id) => blessingOf(id)?.rules)),
  }
}
