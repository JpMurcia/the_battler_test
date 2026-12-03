import { CATS, type Cat } from './cats'
import { EVENT_BANNERS } from './events'
import { LEVELS } from './levels'

/** specs/048 (FR-003). Unidades que solo existen como enemigo. */
export const isEnemyOnly = (catId: string): boolean => catId.startsWith('enemy-') || catId.startsWith('seed-enemy-')

/** Reúne todo `catId` que aparece en los datos de oleadas, incluidos refuerzos. */
function collectCatIds(value: unknown, into: Set<string>): void {
  if (Array.isArray(value)) value.forEach((item) => collectCatIds(item, into))
  else if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (key === 'catId' && typeof item === 'string') into.add(item)
      else collectCatIds(item, into)
    }
  }
}

const waveIds = new Set<string>()
for (const { enemyWave, zombieWave, baseHpTriggers } of [...LEVELS, ...EVENT_BANNERS.map((banner) => banner.specialStage)]) {
  collectCatIds([enemyWave, zombieWave, baseHpTriggers], waveIds)
}

export const getAllies = (): Cat[] => CATS.filter((cat) => !isEnemyOnly(cat.id))
export const getWaveEnemies = (): Cat[] => CATS.filter((cat) => waveIds.has(cat.id) || isEnemyOnly(cat.id))
