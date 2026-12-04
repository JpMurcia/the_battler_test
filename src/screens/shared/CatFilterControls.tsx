import type { CSSProperties } from 'react'
import type { ClassificationType } from '../../engine/types'
import { useTranslation } from '../../i18n/useTranslation'
import { useBrand } from '../../theme/useBrand'
import { RarityBadge } from '../heroes/heroIcons'
import { rarityColor } from '../heroes/heroTypes'
import { RARITY_TAG_CLASS, type RarityType } from '../../data/cats'
import { EMPTY_CAT_FILTER, type CatFilterAbility, type CatFilterState } from '../../data/catFilter'

/**
 * specs/030-filtro-detalle-unidad (US1). Control de filtro compartido entre `TeamScreen` y
 * `CatGuideScreen` — puramente presentacional, la lógica de matching vive en `src/data/catFilter.ts`.
 */

const ALL_RARITIES = Object.keys(RARITY_TAG_CLASS) as RarityType[]
const ALL_TRAITS: ClassificationType[] = ['Red', 'Floating', 'Black', 'Angel', 'Alien', 'Zombie', 'Relic', 'Traitless']
const ALL_ABILITIES: CatFilterAbility[] = ['Weaken', 'Freeze', 'Slow', 'Curse', 'Critical', 'MultiHit']

interface CatFilterControlsProps {
  filter: CatFilterState
  onChange: (filter: CatFilterState) => void
  sortByLevel: boolean
  onToggleSort: () => void
}

export function CatFilterControls({ filter, onChange, sortByLevel, onToggleSort }: CatFilterControlsProps) {
  const { t } = useTranslation()
  const { rarity: rarityLabel } = useBrand()
  const toggleRarity = (rarity: RarityType) => {
    const rarities = filter.rarities.includes(rarity) ? filter.rarities.filter((r) => r !== rarity) : [...filter.rarities, rarity]
    onChange({ ...filter, rarities })
  }

  const select = (label: string, value: string, options: { value: string; label: string }[], pick: (value: string) => void) => (
    <select aria-label={label} value={value} onChange={(event) => pick(event.target.value)}>
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )

  return (
    <div className="hero-filters lobby-glass">
      <div className="hero-filters__chips">
        {ALL_RARITIES.map((rarity) => (
          <label key={rarity} className="hero-chip filter-chip" style={{ '--hero-rarity': rarityColor(rarity) } as CSSProperties}>
            <input className="sr-only" type="checkbox" checked={filter.rarities.includes(rarity)} onChange={() => toggleRarity(rarity)} />
            <RarityBadge rarity={rarity} />
            {rarityLabel(rarity)}
          </label>
        ))}
      </div>
      <div className="hero-filters__row">
        {select(t('filter.trait'), filter.trait ?? '', ALL_TRAITS.map((trait) => ({ value: trait, label: t(`trait.${trait}`) })), (value) => onChange({ ...filter, trait: (value || null) as ClassificationType | null }))}
        {select(t('filter.ability'), filter.ability ?? '', ALL_ABILITIES.map((ability) => ({ value: ability, label: t(`ability.${ability}`) })), (value) => onChange({ ...filter, ability: (value || null) as CatFilterAbility | null }))}
        <button type="button" className="btn" onClick={() => onChange({ ...filter, mode: filter.mode === 'AND' ? 'OR' : 'AND' })}>
          {t('filter.mode')}: {filter.mode === 'AND' ? t('filter.and') : t('filter.or')}
        </button>
        <label className="hero-chip filter-chip">
          <input className="sr-only" type="checkbox" checked={sortByLevel} onChange={onToggleSort} />
          {t('filter.sortLevel')}
        </label>
        <button type="button" className="btn" onClick={() => onChange(EMPTY_CAT_FILTER)}>
          {t('filter.clear')}
        </button>
      </div>
    </div>
  )
}
