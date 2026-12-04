import type { TutorialProgress } from '../db'

/** specs/058 (US3). Pasos de la guía, en orden. */
export type FirstStepId = 'win' | 'upgrade' | 'capsule'
export const FIRST_STEP_IDS: FirstStepId[] = ['win', 'upgrade', 'capsule']

export interface GuideFacts {
  tutorial: TutorialProgress | undefined
  completedLevelCount: number
  /** Nivel más alto entre los gatos poseídos. */
  highestCatLevel: number
}

export interface FirstStep {
  id: FirstStepId
  done: boolean
}

/** «Ganar» y «mejorar» se derivan del estado; «Cápsula» se marca al abrirla (FR-006). */
export function resolveFirstSteps({ tutorial, completedLevelCount, highestCatLevel }: GuideFacts): FirstStep[] {
  const marked = tutorial?.done ?? []
  const derived: Record<FirstStepId, boolean> = {
    win: completedLevelCount > 0,
    upgrade: highestCatLevel > 1,
    capsule: marked.includes('capsule'),
  }
  return FIRST_STEP_IDS.map((id) => ({ id, done: derived[id] || marked.includes(id) }))
}

/** FR-007: una partida anterior a la 058 (sin `tutorial`) solo ve la guía si nunca ganó una etapa. */
export const isNewPlayer = ({ tutorial, completedLevelCount }: Pick<GuideFacts, 'tutorial' | 'completedLevelCount'>) => tutorial !== undefined || completedLevelCount === 0

export function shouldShowGuide(facts: GuideFacts): boolean {
  return isNewPlayer(facts) && !facts.tutorial?.hidden
}

export function shouldShowBattleTips(facts: GuideFacts): boolean {
  return isNewPlayer(facts) && !facts.tutorial?.battleTipsSeen
}

export function markStep(tutorial: TutorialProgress | undefined, id: FirstStepId): TutorialProgress {
  const done = tutorial?.done ?? []
  return done.includes(id) ? (tutorial ?? { done }) : { ...tutorial, done: [...done, id] }
}

/** «Repetir la guía» en Ajustes. */
export const RESTARTED_TUTORIAL: TutorialProgress = { done: [], hidden: false, battleTipsSeen: false }
