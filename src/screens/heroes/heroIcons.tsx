import { Circle, Crown, Diamond, Gem, Handshake, Shield, Star, type LucideIcon } from 'lucide-react'
import type { RarityType } from '../../data/cats'
import type { Ability, AppliesEffect, AttackType, ClassificationType } from '../../engine/types'

/** Forma propia por rareza: se reconocen sin depender del color (FR-002). */
const RARITY_ICONS: Record<RarityType, LucideIcon> = {
  Normal: Circle,
  Especial: Shield,
  Raro: Diamond,
  Superraro: Gem,
  Megarraro: Star,
  Legendario: Crown,
  Colaboración: Handshake,
}

export function RarityIcon({ rarity, size = 16 }: { rarity: RarityType; size?: number }) {
  const Icon = RARITY_ICONS[rarity]
  return <Icon size={size} aria-hidden="true" />
}

/** Insignia sobre el color de su rareza (`--hero-rarity` del contenedor). */
export function RarityBadge({ rarity }: { rarity: RarityType }) {
  return (
    <span className="rarity-badge">
      <RarityIcon rarity={rarity} size={18} />
    </span>
  )
}

const STANDARD_TRAITS: ClassificationType[] = ['Red', 'Floating', 'Black', 'Angel', 'Alien', 'Zombie', 'Relic', 'Traitless']

/** Los rasgos especiales no tienen insignia propia. */
export const isStandardTrait = (trait: string): trait is ClassificationType => (STANDARD_TRAITS as string[]).includes(trait)

export function TraitIcon({ trait, size = 24 }: { trait: ClassificationType; size?: number }) {
  return <img className="ui-icon" src={`/ui/trait/${trait}.svg`} width={size} height={size} alt="" />
}

export type AbilityIconName = Ability['kind'] | AppliesEffect['type'] | AttackType | 'Immune' | 'None'

export function AbilityIcon({ name, size = 38 }: { name: AbilityIconName; size?: number }) {
  return <img className="ui-icon" src={`/ui/ability/${name}.svg`} width={size} height={size} alt="" />
}
