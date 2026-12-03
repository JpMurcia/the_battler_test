import { ALLY_PRESENTATION } from './presentation/allies'
import { ENEMY_PRESENTATION } from './presentation/enemies'

/**
 * specs/048 (data-model.md). Presentación de cada unidad: historia y escenas, separada de las reglas de combate.
 * Añadir una escena es añadir un elemento a `scenes`; ninguna pantalla cambia.
 */
export type SceneBackdropId = 'tower' | 'forest' | 'sea' | 'forge' | 'cave' | 'court' | 'roof' | 'snow' | 'bridge' | 'library' | 'tavern' | 'sky'
export type SceneKind = 'image' | 'animation' | 'comic'
export type ScenePose = 'stand' | 'walk' | 'attack' | 'hit' | 'cheer'

export interface SceneActor {
  unitId: string
  /** Posición horizontal del centro, 0–100. */
  x: number
  /** Altura respecto a la viñeta, 0–100. */
  size: number
  pose: ScenePose
  flip?: boolean
}

export interface ScenePanel {
  backdrop: SceneBackdropId
  cast: SceneActor[]
  text: string
  /** Ilustración definitiva (imagen o GIF, specs 043/050). Si no carga, se dibuja la escena por código. */
  image?: string
}

export interface PresentationScene {
  id: string
  title: string
  kind: SceneKind
  /** Nivel (sin plus) que la abre en un aliado. En un enemigo basta con haberlo encontrado. */
  level: number
  panels: ScenePanel[]
}

/** Solo aspecto: nunca altera estadísticas (FR-013). */
export interface UnitVariant {
  id: string
  name: string
  /** Giro de tono de la unidad, en grados. */
  hueShift: number
}

export interface UnitPresentation {
  quote: string
  origin: string
  /** Uno por forma: Base, Segunda, Verdadera. */
  lore: string[]
  scenes: PresentationScene[]
  variants?: UnitVariant[]
  extraTags?: Record<string, string>
}

const EMPTY: UnitPresentation = { quote: '', origin: '', lore: [], scenes: [] }

/** Un gato que también aparece como enemigo comparte la ficha del aliado. */
export function getPresentation(unitId: string): UnitPresentation {
  return ALLY_PRESENTATION[unitId] ?? ENEMY_PRESENTATION[unitId] ?? EMPTY
}

/** `level` nulo = enemigo encontrado: todo abierto. */
export const isSceneOpen = (scene: PresentationScene, level: number | null): boolean => level === null || level >= scene.level

export const scenesOpenedAt = (unitId: string, level: number): PresentationScene[] => getPresentation(unitId).scenes.filter((scene) => scene.level === level)

export function countNewScenes(unitId: string, level: number | null, seen: readonly string[]): number {
  return getPresentation(unitId).scenes.filter((scene) => isSceneOpen(scene, level) && !seen.includes(scene.id)).length
}
