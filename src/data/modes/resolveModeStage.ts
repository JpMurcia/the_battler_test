import type { Level } from '../levels'
import { buildDailyStage } from './dailyChallenge'
import { parseModeStageId, type ModeKind } from './modeIds'
import { buildStarStage } from './stars'
import { buildTowerStage } from './tower'
import { buildArenaStage } from './arena'
import { buildSurvivalStage } from './survival'
import { buildExpeditionStage } from './expedition'
import { buildConveyorStage, buildPuzzleStage } from './minigames'

type Builder = (args: string[]) => Level | undefined

const BUILDERS: Partial<Record<ModeKind, Builder>> = {
  reto: ([dateKey]) => (dateKey ? buildDailyStage(dateKey) : undefined),
  estrella: buildStarStage,
  torre: buildTowerStage,
  arena: buildArenaStage,
  supervivencia: buildSurvivalStage,
  expedicion: buildExpeditionStage,
  cinta: buildConveyorStage,
  puzle: buildPuzzleStage,
}

/** Cada modo nuevo registra aquí cómo construir sus etapas (specs/067–074). */
export function registerModeBuilder(kind: ModeKind, builder: Builder): void {
  BUILDERS[kind] = builder
  cache.clear()
}

// El motor resuelve la etapa en cada paso: se construye una vez por id.
const cache = new Map<string, Level | undefined>()

export function resolveModeStage(id: string): Level | undefined {
  if (cache.has(id)) return cache.get(id)
  const parsed = parseModeStageId(id)
  const level = parsed ? BUILDERS[parsed.kind]?.(parsed.args) : undefined
  if (parsed) cache.set(id, level)
  return level
}

/** Solo para pruebas y para modos cuyo contenido cambia con el progreso (Expedición). */
export function forgetModeStage(id?: string): void {
  if (id) cache.delete(id)
  else cache.clear()
}
