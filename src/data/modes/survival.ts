import { LEVELS, type EnemyWaveEntry, type Level } from '../levels'
import { findArcByLevelId } from '../sagaArcs'
import { modeStageId } from './modeIds'

/** specs/070 (US2). Supervivencia: oleadas sin fin, cada vez más densas y con enemigos de más adelante. */
export const SURVIVAL_ID = modeStageId('supervivencia', 1)
/** Más de lo que nadie aguanta: la etapa no se acaba nunca. */
const SURVIVAL_SECONDS = 1800
const UNBREAKABLE_BASE = 1e12
export const SURVIVAL_COINS_PER_SECOND = 3

/** Enemigos en el orden en que aparecen en la campaña: los primeros son los más flojos. */
function enemyLadder(): string[] {
  const seen: string[] = []
  for (const level of LEVELS.filter((candidate) => candidate.region.startsWith('imperio-de-los-gatos'))) {
    for (const { catId } of level.enemyWave) if (!seen.includes(catId)) seen.push(catId)
  }
  return seen
}

export function survivalWave(): EnemyWaveEntry[] {
  const ladder = enemyLadder()
  const wave: EnemyWaveEntry[] = []
  let t = 2
  let index = 0
  while (t < SURVIVAL_SECONDS && ladder.length) {
    // Cada minuto entra un enemigo nuevo en el sorteo; el intervalo baja de 5 s a 1,5 s.
    const unlocked = Math.min(ladder.length, 2 + Math.floor(t / 60))
    wave.push({ catId: ladder[(index * 7 + Math.floor(t)) % unlocked], spawnAtSeconds: Math.round(t * 10) / 10 })
    t += Math.max(1.5, 5 - t / 90)
    index += 1
  }
  return wave
}

export function buildSurvivalStage([raw]: string[]): Level | undefined {
  if (raw !== '1') return undefined
  const template = LEVELS.find((level) => level.region === 'imperio-de-los-gatos-cap1')
  if (!template) return undefined
  return {
    ...template,
    id: SURVIVAL_ID,
    name: 'Supervivencia',
    region: 'supervivencia',
    enemyBaseHp: UNBREAKABLE_BASE,
    enemyWave: survivalWave(),
    baseHpTriggers: undefined,
    maxSimultaneousEnemies: 12,
    currencyReward: 0,
    costMultiplier: findArcByLevelId(template.id)?.costMultiplier,
    energyCost: 15,
    energyCostByArc: undefined,
    treasureId: undefined,
    firstVictoryUnlockCatId: undefined,
    battleItemRewards: undefined,
    zombieWave: undefined,
    rules: { survival: true },
  }
}
