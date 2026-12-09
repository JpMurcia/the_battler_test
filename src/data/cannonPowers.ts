import { CANNON_DEBUFFS, CANNON_KNOCKBACK_DISTANCE, type CannonHeadEffect } from './ototoCorps'
import type { TranslationKey } from '../i18n/translations'

/** specs/077: el disparo normal y las cinco cabezas de cañón, con su color y sus textos. Solo presentación. */
export type CannonPowerId = 'base' | CannonHeadEffect

export interface CannonPowerView {
  id: CannonPowerId
  /** Color del anillo, el brillo y la estela. */
  color: string
  name: TranslationKey
  description: TranslationKey
}

export const CANNON_POWERS: Record<CannonPowerId, CannonPowerView> = {
  base: { id: 'base', color: '#f5c24a', name: 'cannon.power.base', description: 'cannon.desc.base' },
  Knockback: { id: 'Knockback', color: '#8fd8ff', name: 'cannon.power.Knockback', description: 'cannon.desc.Knockback' },
  Weaken: { id: 'Weaken', color: '#f09a4a', name: 'cannon.power.Weaken', description: 'cannon.desc.Weaken' },
  Freeze: { id: 'Freeze', color: '#8ee3ff', name: 'cannon.power.Freeze', description: 'cannon.desc.Freeze' },
  Slow: { id: 'Slow', color: '#a7dd8c', name: 'cannon.power.Slow', description: 'cannon.desc.Slow' },
  Curse: { id: 'Curse', color: '#a98bff', name: 'cannon.power.Curse', description: 'cannon.desc.Curse' },
}

export const cannonPowerOf = (head: CannonHeadEffect | undefined): CannonPowerView => CANNON_POWERS[head ?? 'base']

/** Cifra del efecto de la cabeza para la pastilla de la pausa (p. ej. «−50 % · 5 s»); `undefined` en el disparo normal. */
export function cannonEffectValue(head: CannonHeadEffect | undefined): string | undefined {
  if (!head) return undefined
  if (head === 'Knockback') return String(CANNON_KNOCKBACK_DISTANCE)
  const effect = CANNON_DEBUFFS[head]
  const percent = effect.magnitude !== undefined ? `−${Math.round(effect.magnitude * 100)} % · ` : ''
  return `${percent}${effect.durationSeconds} s`
}
