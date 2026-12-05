import { localDateKey, type ModesProgress } from './progress'

/** specs/069. Premio por días seguidos (7 días; luego vuelve a empezar) y logros permanentes. */
export interface Reward {
  currency?: number
  np?: number
  gachaCurrency?: number
  items?: Record<string, number>
}

export const LOGIN_REWARDS: Reward[] = [
  { currency: 300 },
  { currency: 500 },
  { items: { 'speed-boost': 1, 'extra-energy': 1 } },
  { currency: 800 },
  { np: 3 },
  { currency: 1200 },
  { gachaCurrency: 150 },
]

const DAY_MS = 86_400_000

/** Qué día de la racha toca hoy (1-7) y si ya se cobró. */
export function loginState(login: ModesProgress['login'], nowMs: number): { day: number; claimed: boolean } {
  const today = localDateKey(nowMs)
  if (login.lastDateKey === today) return { day: login.streak, claimed: true }
  const yesterday = localDateKey(nowMs - DAY_MS)
  // Las horas de verano no importan: se compara la fecha local de «hace 24 h».
  const continues = login.lastDateKey === yesterday || localDateKey(nowMs - DAY_MS - 3_600_000) === login.lastDateKey
  const day = continues && login.streak < LOGIN_REWARDS.length ? login.streak + 1 : 1
  return { day, claimed: false }
}

export interface AchievementStats {
  wins: number
  cats: number
  evolved: number
  treasures: number
  stars: number
  towerFloor: number
  enemiesSeen: number
}

export interface Achievement {
  id: string
  stat: keyof AchievementStats
  target: number
  reward: Reward
}

/** Escalones por estadística; se cobran a mano. */
const tiers = (stat: keyof AchievementStats, targets: number[], reward: (index: number) => Reward): Achievement[] =>
  targets.map((target, index) => ({ id: `${stat}-${target}`, stat, target, reward: reward(index) }))

export const ACHIEVEMENTS: Achievement[] = [
  ...tiers('wins', [10, 50, 100, 150], (index) => ({ currency: 1000 * (index + 1), np: 2 * (index + 1) })),
  ...tiers('cats', [10, 25, 50], (index) => ({ gachaCurrency: 100 * (index + 1) })),
  ...tiers('evolved', [1, 5, 10], (index) => ({ np: 3 * (index + 1) })),
  ...tiers('treasures', [10, 30, 60], (index) => ({ currency: 1500 * (index + 1) })),
  ...tiers('stars', [10, 50, 150], (index) => ({ gachaCurrency: 100 * (index + 1), np: 2 * (index + 1) })),
  ...tiers('towerFloor', [10, 20, 30], (index) => ({ np: 5 * (index + 1) })),
  ...tiers('enemiesSeen', [10, 25], (index) => ({ currency: 1000 * (index + 1) })),
]
