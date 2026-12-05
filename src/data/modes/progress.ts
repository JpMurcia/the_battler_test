/** specs/066 (FR-004). Progreso de los modos de juego (retos, estrellas, torre, arena…), una fila en la tabla `modes`. */
export interface ExpeditionRun {
  seed: number
  /** Etapa siguiente (0-7). */
  stage: number
  blessingIds: string[]
  /** Bendiciones ofrecidas tras la última victoria, a elegir antes de seguir. */
  offer: string[] | null
}

export interface ModesProgress {
  /** Días (`YYYY-MM-DD` local) con el Reto del día ganado. */
  dailyDone: string[]
  /** Mejor estrella ganada por etapa de campaña (2 o 3). */
  stars: Record<string, number>
  /** Piso más alto superado de la Torre Felina. */
  towerFloor: number
  /** Mejor puntuación de la semana en la Arena. */
  arena: { weekKey: string; best: number } | null
  /** Segundos aguantados en Supervivencia (récord). */
  survivalBest: number
  /** Premio por días seguidos. */
  login: { lastDateKey: string; streak: number }
  achievementsClaimed: string[]
  expedition: ExpeditionRun | null
  /** Etapas superadas en la mejor Expedición. */
  expeditionBest: number
  /** Estrellas (1-3) por puzle. */
  puzzleStars: Record<string, number>
  /** Etapas de la Cinta superadas. */
  conveyorCleared: string[]
  board: { dice: number; position: number; laps: number }
}

export const DEFAULT_MODES: ModesProgress = {
  dailyDone: [],
  stars: {},
  towerFloor: 0,
  arena: null,
  survivalBest: 0,
  login: { lastDateKey: '', streak: 0 },
  achievementsClaimed: [],
  expedition: null,
  expeditionBest: 0,
  puzzleStars: {},
  conveyorCleared: [],
  board: { dice: 0, position: 0, laps: 0 },
}

/** Fecha local `YYYY-MM-DD` (los modos siguen el día del dispositivo, como el calendario de la 061). */
export function localDateKey(ms: number): string {
  const date = new Date(ms)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/** Lunes de la semana local, como clave de la Arena. */
export function localWeekKey(ms: number): string {
  const date = new Date(ms)
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7))
  return localDateKey(monday.getTime())
}

/** Generador determinista (mulberry32) a partir de un texto: mismo día, mismo reto para todos. */
export function seededRandom(seed: string | number): () => number {
  let h = typeof seed === 'number' ? seed >>> 0 : 2166136261
  if (typeof seed === 'string') for (let i = 0; i < seed.length; i += 1) h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0
  return () => {
    h = (h + 0x6d2b79f5) >>> 0
    let t = h
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
