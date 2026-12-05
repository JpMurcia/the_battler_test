import { ACHIEVEMENTS, loginState, LOGIN_REWARDS, type AchievementStats } from '../data/modes/rewardsCalendar'
import { localDateKey } from '../data/modes/progress'
import { useMetaStore } from './useMetaStore'

type Meta = ReturnType<typeof useMetaStore.getState>

/** specs/069. Estadísticas de los logros, todas derivadas de la partida (sin contadores nuevos). */
export function achievementStats(meta: Pick<Meta, 'completedLevelIds' | 'ownedCats' | 'obtainedTreasureIds' | 'modes' | 'encounteredEnemyCatIds'>): AchievementStats {
  const owned = Object.values(meta.ownedCats)
  return {
    wins: meta.completedLevelIds.length,
    cats: owned.length,
    evolved: owned.filter((cat) => cat.evolutionStage !== 'Base').length,
    treasures: meta.obtainedTreasureIds.length,
    stars: Object.values(meta.modes.stars).reduce((sum, value) => sum + value, 0),
    towerFloor: meta.modes.towerFloor,
    enemiesSeen: meta.encounteredEnemyCatIds.length,
  }
}

/** Cobra el premio del día; `false` si ya estaba cobrado. */
export function claimLoginReward(nowMs = Date.now()): boolean {
  const meta = useMetaStore.getState()
  const { day, claimed } = loginState(meta.modes.login, nowMs)
  if (claimed) return false
  meta.grantRewards(LOGIN_REWARDS[day - 1])
  meta.updateModes({ login: { lastDateKey: localDateKey(nowMs), streak: day } })
  return true
}

export function claimAchievement(id: string): boolean {
  const meta = useMetaStore.getState()
  const achievement = ACHIEVEMENTS.find((candidate) => candidate.id === id)
  if (!achievement || meta.modes.achievementsClaimed.includes(id)) return false
  if (achievementStats(meta)[achievement.stat] < achievement.target) return false
  meta.grantRewards(achievement.reward)
  meta.updateModes((modes) => ({ achievementsClaimed: [...modes.achievementsClaimed, id] }))
  return true
}

/** Cuántos premios hay por cobrar (para el aviso del lobby). */
export function pendingRewards(meta: Meta, nowMs: number): number {
  const stats = achievementStats(meta)
  const achievements = ACHIEVEMENTS.filter(({ id, stat, target }) => !meta.modes.achievementsClaimed.includes(id) && stats[stat] >= target).length
  return achievements + (loginState(meta.modes.login, nowMs).claimed ? 0 : 1)
}
