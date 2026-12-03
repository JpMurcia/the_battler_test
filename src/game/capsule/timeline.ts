/** Duración de la apertura; las cartas tardan como mucho 2,1 s más (specs/049 FR-004: 4 s y 8 s en total). */
export const OPENING_SECONDS = { single: 2.2, multi: 3 } as const

export interface CapsulePose {
  /** Fracción de pantalla por encima del centro: 0 = ya en su sitio. */
  drop: number
  shake: number
  open: number
  glow: number
  burst: number
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const easeOut = (value: number) => 1 - (1 - value) ** 3

/** Pose en `t` ∈ [0, 1]: cae, tiembla y se abre. Un único destello, sin parpadeo (FR-005). */
export function getCapsulePose(t: number): CapsulePose {
  const fall = easeOut(clamp(t / 0.25))
  const shaking = clamp((t - 0.25) / 0.35)
  const opening = easeOut(clamp((t - 0.62) / 0.38))
  return {
    drop: (fall - 1) * 0.8,
    shake: t < 0.62 ? Math.sin(shaking * Math.PI * 6) * shaking : 0,
    open: opening,
    glow: t < 0.62 ? shaking * 0.35 : 0.35 + opening * 0.65,
    burst: opening,
  }
}
