import { USER_RANK_THRESHOLDS } from '../../data/userRankThresholds'

/** Fracción 0–1 hasta la siguiente recompensa de rango; 1 cuando ya no quedan (FR-003). */
export function getRankProgress(rank: number, thresholds = USER_RANK_THRESHOLDS): { fraction: number; next: number | null } {
  let previous = 0
  for (const { rank: target } of thresholds) {
    if (rank < target) return { fraction: Math.max(0, (rank - previous) / (target - previous)), next: target }
    previous = target
  }
  return { fraction: 1, next: null }
}
