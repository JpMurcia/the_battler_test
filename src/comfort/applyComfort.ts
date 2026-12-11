import { setReducedMotionOverride } from '../game/motionPreference'
import { resolveComfort, type ComfortSettings } from './comfort'

/** Escala de texto actual, para el texto que Pixi dibuja (se lee por tick, sin re-render). */
let currentTextScale = 1
export const getTextScale = (): number => currentTextScale

/**
 * specs/082 (FR-002, FR-003): escala de texto y «reducir movimiento» en la raíz. El CSS lee `--bc-text-scale` y
 * `:root[data-reduce-motion]`; el render de Pixi lee `prefersReducedMotion()` y `getTextScale()`.
 */
export function applyComfort(settings: ComfortSettings | undefined, root: HTMLElement = document.documentElement): void {
  const comfort = resolveComfort(settings)
  currentTextScale = comfort.textScale
  root.style.setProperty('--bc-text-scale', String(comfort.textScale))
  if (comfort.reduceMotion) root.dataset.reduceMotion = ''
  else delete root.dataset.reduceMotion
  setReducedMotionOverride(comfort.reduceMotion)
}
