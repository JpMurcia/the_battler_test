import { LEVELS, type Level } from './levels'
import { isModeStageId } from './modes/modeIds'
import { SAGA_ARCS } from './sagaArcs'
import type { EnrageRule } from './stageRules'

/**
 * specs/071. Jefes por fases: el jefe de cada arco se enfurece al 50 % y al 25 % de vida. Vale para su etapa de
 * campaña y para las etapas de modo hechas a partir de ella (estrellas, torre…), que conservan su nombre.
 */
export const BOSS_PHASES: Omit<EnrageRule, 'catId'>[] = [
  { atHpPercent: 50, damageMultiplier: 1, speedMultiplier: 1.2 },
  { atHpPercent: 25, damageMultiplier: 1.1, speedMultiplier: 1.1 },
]

export function bossPhasesFor(level: Pick<Level, 'id' | 'name' | 'enemyWave'> | undefined): EnrageRule[] | undefined {
  if (!level) return undefined
  for (const arc of SAGA_ARCS) {
    const { bossLevelId, bossCatId } = arc
    if (!bossLevelId || !bossCatId || !level.enemyWave.some(({ catId }) => catId === bossCatId)) continue
    const isBossStage = level.id === bossLevelId || (isModeStageId(level.id) && level.name === LEVELS.find(({ id }) => id === bossLevelId)?.name)
    if (isBossStage) return BOSS_PHASES.map((phase) => ({ ...phase, catId: bossCatId }))
  }
  return undefined
}
