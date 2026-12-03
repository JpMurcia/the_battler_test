import type { PresentationScene, SceneActor, SceneBackdropId, ScenePanel, UnitPresentation } from '../unitPresentation'

/** [título, fondo, rival ('' = sin rival), textos…]. Con varios textos es un cómic. */
export type SceneDraft = [title: string, backdrop: SceneBackdropId, foeId: string, ...texts: string[]]

/** Puesta en escena por viñeta: llegada, choque, desenlace y cierre. */
function stageCast(unitId: string, foeId: string, beat: number): SceneActor[] {
  if (!foeId) {
    return [{ unitId, x: [30, 50, 64, 50][beat % 4], size: [52, 58, 60, 66][beat % 4], pose: (['walk', 'stand', 'cheer', 'cheer'] as const)[beat % 4] }]
  }
  const foe = (x: number, pose: SceneActor['pose'], size: number): SceneActor => ({ unitId: foeId, x, size, pose, flip: true })
  switch (beat % 4) {
    case 0:
      return [foe(82, 'stand', 34), { unitId, x: 26, size: 52, pose: 'walk' }]
    case 1:
      return [foe(70, 'hit', 54), { unitId, x: 34, size: 58, pose: 'attack' }]
    case 2:
      return [foe(84, 'hit', 30), { unitId, x: 44, size: 66, pose: 'cheer' }]
    default:
      return [{ unitId, x: 50, size: 70, pose: 'cheer' }]
  }
}

function scene(unitId: string, index: number, level: number, animated: boolean, [title, backdrop, foeId, ...texts]: SceneDraft): PresentationScene {
  const comic = texts.length > 1
  const panels: ScenePanel[] = texts.map((text, beat) => ({ backdrop, text, cast: stageCast(unitId, foeId, comic ? beat : 1) }))
  return { id: `${unitId}/${index}`, title, level, kind: comic ? 'comic' : animated ? 'animation' : 'image', panels }
}

const ALLY_LEVELS = [1, 5, 10, 15, 20]

/** Aliado: estampa (nivel 1), cómic (5), escena animada (10) y, si hay más, 15 y 20. */
export function ally(id: string, origin: string, quote: string, lore: string[], ...drafts: SceneDraft[]): [string, UnitPresentation] {
  return [id, { origin, quote, lore, scenes: drafts.map((draft, i) => scene(id, i, ALLY_LEVELS[i], i === 2, draft)) }]
}

export function enemy(id: string, origin: string, quote: string, lore: string, ...drafts: SceneDraft[]): [string, UnitPresentation] {
  return [id, { origin, quote, lore: [lore], scenes: drafts.map((draft, i) => scene(id, i, 1, false, draft)) }]
}
