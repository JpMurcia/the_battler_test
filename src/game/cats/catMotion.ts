import type { CatGesture } from './catGestures'

/**
 * Animación más viva sobre cualquier gesto: aplastar y estirar, anticipación, arrastre de cola y cabeza y mirar
 * alrededor en reposo (specs/078, aprobado en `docs/design/early-enemies-sheet.html`). Función pura que aplica `CatRig`.
 */
export interface LivelyGesture extends CatGesture {
  /** Escala desde los pies; el área se conserva (`squashX · squashY ≈ 1`). */
  squashX: number
  squashY: number
}

const STEP_RADIANS_PER_SECOND = 9

export function liven(gesture: CatGesture, seconds: number, walking: boolean, strike: number, reduced: boolean): LivelyGesture {
  if (reduced) return { ...gesture, squashX: 1, squashY: 1 }
  const back = Math.min(0, strike)
  const hit = Math.max(0, strike)
  const phase = seconds * STEP_RADIANS_PER_SECOND
  // Rebote del paso: bajo al apoyar, alto a mitad de zancada.
  const bounce = walking ? Math.abs(Math.sin(phase)) : 0
  const breath = Math.sin(seconds * 2.4)
  // Se encoge al preparar el golpe y se estira al soltarlo.
  const squashY = 1 + (walking ? bounce * 0.07 - 0.035 : breath * 0.018) + back * 0.14 + hit * 0.12
  const glance = walking || strike !== 0 ? 0 : Math.max(0, Math.sin(seconds * 0.9) - 0.6) * 0.35
  return {
    ...gesture,
    squashY,
    squashX: 1 / squashY,
    rise: gesture.rise + bounce * 10,
    dash: gesture.dash + back * 14 + hit * 12,
    lean: gesture.lean + back * 0.06 + hit * 0.07,
    head: gesture.head + (walking ? Math.sin(phase * 2 - 1.1) * 0.06 : 0) - glance - back * 0.08 + hit * 0.1,
    headY: gesture.headY + (walking ? Math.sin(phase * 2 - 0.9) * 4 : 0),
    tail: gesture.tail + Math.sin(seconds * (walking ? 9 : 2.2) - 1.4) * (walking ? 0.22 : 0.14) - back * 0.35 + hit * 0.45,
    item: gesture.item + (walking ? Math.sin(phase - 1.2) * 0.09 : 0),
    armFar: gesture.armFar * 1.2,
    armNear: gesture.armNear * 1.2,
  }
}
