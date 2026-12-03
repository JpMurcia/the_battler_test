import { Bird, Bone, CircleOff, Circle, Crown, Diamond, Flame, Gem, Ghost, Handshake, Moon, Rocket, Shield, Sparkles, Star, type LucideIcon } from 'lucide-react'
import type { RarityType } from '../../data/cats'
import type { ClassificationType } from '../../engine/types'

/** Forma propia por rareza y rasgo: se reconocen sin depender del color (FR-002). */
const RARITY_ICONS: Record<RarityType, LucideIcon> = {
  Normal: Circle,
  Especial: Shield,
  Raro: Diamond,
  Superraro: Gem,
  Megarraro: Star,
  Legendario: Crown,
  Colaboración: Handshake,
}

const TRAIT_ICONS: Record<ClassificationType, LucideIcon> = {
  Red: Flame,
  Floating: Bird,
  Black: Moon,
  Angel: Sparkles,
  Alien: Rocket,
  Zombie: Ghost,
  Relic: Bone,
  Traitless: CircleOff,
}

export function RarityIcon({ rarity, size = 16 }: { rarity: RarityType; size?: number }) {
  const Icon = RARITY_ICONS[rarity]
  return <Icon size={size} aria-hidden="true" />
}

export function TraitIcon({ trait, size = 16 }: { trait: ClassificationType; size?: number }) {
  const Icon = TRAIT_ICONS[trait]
  return <Icon size={size} aria-hidden="true" />
}
