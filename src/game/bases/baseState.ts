/**
 * specs/056-torres-de-batalla. Estado visual de una base como matemática pura, sin Pixi ni React (mismo patrón que
 * `eventAnimations.ts`): etapa de daño, carga del cañón, golpe, retroceso y humo. `BaseTower` guarda el rastreador en
 * un ref y lo consulta en su `useTick`, sin estado de React por fotograma (Constitución § VI).
 * Las distancias están en unidades del lienzo de la base (230×350).
 */

export const BASE_ANIMATION = {
  hitShakeSeconds: 0.18,
  hitShakePx: 6,
  hitFlashSeconds: 0.08,
  /** Biblia de arte §1 y specs/044: nada destella más de 3 veces por segundo (FR-006). */
  hitMinIntervalSeconds: 1 / 3,
  recoilSeconds: 0.3,
  recoilPx: 16,
  /** FR-004: el fogonazo dura menos de 0,4 s. */
  muzzleFlashSeconds: 0.25,
  smokePeriodSeconds: 2.4,
  hpEpsilon: 0.01,
} as const

export type DamageStage = 0 | 1 | 2

/** FR-007: una grieta bajo 2/3 de vida y dos más (con humo) bajo 1/3. */
export function getDamageStage(hpFraction: number): DamageStage {
  if (hpFraction < 1 / 3) return 2
  if (hpFraction < 2 / 3) return 1
  return 0
}

/** FR-004: carga del cañón especial de 0 (recién disparado) a 1 (listo). */
export function getChargeFraction({ rechargeRemaining, rechargeDurationSeconds }: { rechargeRemaining: number; rechargeDurationSeconds: number }): number {
  if (rechargeDurationSeconds <= 0) return 1
  return Math.min(1, Math.max(0, 1 - rechargeRemaining / rechargeDurationSeconds))
}

/** Rastreador mutable por base: se observa la vida en cada fotograma y se deduce el golpe. */
export interface BaseTracker {
  lastHp: number | null
  hitAt: number
  flashAt: number
  lastCharge: number | null
  firedAt: number
}

export function createBaseTracker(): BaseTracker {
  return { lastHp: null, hitAt: -Infinity, flashAt: -Infinity, lastCharge: null, firedAt: -Infinity }
}

/** Vuelve al estado inicial (reiniciar la etapa). */
export function resetBaseTracker(tracker: BaseTracker): void {
  Object.assign(tracker, createBaseTracker())
}

/** Registra la vida de este fotograma: si bajó, la base tiembla; el destello respeta el tope de 3 por segundo. */
export function observeBaseHp(tracker: BaseTracker, hp: number, clock: number): void {
  if (tracker.lastHp !== null && hp < tracker.lastHp - BASE_ANIMATION.hpEpsilon) {
    tracker.hitAt = clock
    if (clock - tracker.flashAt >= BASE_ANIMATION.hitMinIntervalSeconds) tracker.flashAt = clock
  }
  tracker.lastHp = hp
}

/** Registra la carga de este fotograma: pasar de lista a recargando es un disparo. */
export function observeCharge(tracker: BaseTracker, charge: number, clock: number): void {
  if (tracker.lastCharge !== null && tracker.lastCharge >= 1 && charge < 1) tracker.firedAt = clock
  tracker.lastCharge = charge
}

export interface BaseHitPose {
  offsetX: number
  flash: boolean
}

/** FR-006/FR-008: temblor que se apaga y destello breve; con «reducir movimiento», solo el destello. */
export function getBaseHitPose(tracker: BaseTracker, clock: number, reducedMotion: boolean): BaseHitPose {
  const flash = clock - tracker.flashAt < BASE_ANIMATION.hitFlashSeconds
  const p = (clock - tracker.hitAt) / BASE_ANIMATION.hitShakeSeconds
  if (reducedMotion || p < 0 || p >= 1) return { offsetX: 0, flash }
  return { offsetX: Math.sin(p * Math.PI * 4) * (1 - p) * BASE_ANIMATION.hitShakePx, flash }
}

export interface CannonPose {
  /** Retroceso del cañón hacia la torre, en positivo. */
  recoil: number
  /** Opacidad del fogonazo (0 = no se ve). */
  flashAlpha: number
  flashScale: number
}

/** FR-004: retroceso que vuelve suave y fogonazo de menos de 0,4 s. Con «reducir movimiento», sin retroceso. */
export function getCannonPose(tracker: BaseTracker, clock: number, reducedMotion: boolean): CannonPose {
  const since = clock - tracker.firedAt
  const recoilP = since / BASE_ANIMATION.recoilSeconds
  const flashP = since / BASE_ANIMATION.muzzleFlashSeconds
  return {
    recoil: !reducedMotion && recoilP >= 0 && recoilP < 1 ? BASE_ANIMATION.recoilPx * (1 - recoilP) ** 2 : 0,
    flashAlpha: flashP >= 0 && flashP < 1 ? 1 - flashP : 0,
    flashScale: flashP >= 0 && flashP < 1 ? 0.7 + flashP * 0.5 : 1,
  }
}

export interface SmokePuff {
  x: number
  y: number
  radius: number
  alpha: number
}

const STILL_PHASES = [0.15, 0.48, 0.8] as const

/** FR-007/FR-008: tres bocanadas que suben en bucle; con «reducir movimiento» quedan quietas. Relativas a la chimenea. */
export function getSmokePuffs(clock: number, reducedMotion: boolean): SmokePuff[] {
  return STILL_PHASES.map((still, i) => {
    const t = reducedMotion ? still : (clock / BASE_ANIMATION.smokePeriodSeconds + i / 3) % 1
    return { x: Math.sin(t * Math.PI * 2) * 8 + t * 10, y: -t * 90, radius: 14 + t * 18, alpha: 0.75 * (1 - t * 0.85) }
  })
}
