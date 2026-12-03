import { EMPTY_CAT_FILTER, matchesCatFilter, type CatFilterState } from '../../data/catFilter'
import type { Cat, EvolutionStage, RarityType } from '../../data/cats'

export type HeroSide = 'ally' | 'enemy'
export type HeroStateFilter = 'all' | 'owned' | 'team'

const RARITY_COLOR: Record<RarityType, string> = {
  Normal: 'var(--ui-rarity-normal)',
  Especial: 'var(--ui-rarity-especial)',
  Raro: 'var(--ui-rarity-raro)',
  Superraro: 'var(--ui-rarity-superraro)',
  Megarraro: 'var(--ui-rarity-megarraro)',
  Legendario: 'var(--ui-rarity-legendario)',
  Colaboración: 'var(--ui-rarity-colaboracion)',
}

export const rarityColor = (rarity: RarityType | undefined): string => (rarity ? RARITY_COLOR[rarity] : 'var(--ui-border-strong)')

export interface HeroFilter extends CatFilterState {
  state: HeroStateFilter
  sortByLevel: boolean
}

export const EMPTY_HERO_FILTER: HeroFilter = { ...EMPTY_CAT_FILTER, state: 'all', sortByLevel: false }

export const FORM_ORDER: EvolutionStage[] = ['Base', 'Second', 'True']

export const formsOf = (cat: Cat): EvolutionStage[] => FORM_ORDER.filter((form) => form === 'Base' || (form === 'Second' ? cat.evolutions?.second : cat.evolutions?.true))

export interface HeroEntry {
  cat: Cat
  /** Bloqueado: aliado sin obtener o enemigo sin encontrar. */
  locked: boolean
  level: number
  inTeam: boolean
}

/**
 * FR-005. Por rasgo, habilidad o estado lo bloqueado no aparece: si no, filtrar revelaría sus datos (SC-008).
 * En Enemigos el rasgo es el propio y la rareza no se usa.
 */
export function filterHeroes(entries: HeroEntry[], filter: HeroFilter, side: HeroSide): HeroEntry[] {
  const visible = entries.filter(({ cat, locked, inTeam }) => {
    if (filter.state === 'owned' && locked) return false
    if (filter.state === 'team' && !inTeam) return false
    if (locked) {
      if (filter.trait !== null || filter.ability !== null) return false
      return side === 'enemy' || filter.rarities.length === 0 || (cat.rarity !== undefined && filter.rarities.includes(cat.rarity))
    }
    if (side === 'ally') return matchesCatFilter(cat, filter)
    const trait = filter.trait === null || cat.classification === filter.trait
    const ability = matchesCatFilter(cat, { ...EMPTY_CAT_FILTER, ability: filter.ability })
    return filter.trait !== null && filter.ability !== null && filter.mode === 'OR' ? trait || ability : trait && ability
  })
  if (!filter.sortByLevel || side === 'enemy') return visible
  return [...visible].sort((a, b) => Number(a.locked) - Number(b.locked) || a.level - b.level)
}
