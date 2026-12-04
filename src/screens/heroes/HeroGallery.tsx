import { tn } from '../../i18n/content'
import { Users } from 'lucide-react'
import { useMemo, useState, type CSSProperties } from 'react'
import { RARITY_TAG_CLASS, type Cat, type RarityType } from '../../data/cats'
import type { CatFilterAbility } from '../../data/catFilter'
import { countNewScenes } from '../../data/unitPresentation'
import { getAllies, getWaveEnemies } from '../../data/unitRoster'
import type { ClassificationType } from '../../engine/types'
import { useTranslation } from '../../i18n/useTranslation'
import { formatCatLevel, useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { Purse } from '../shared/Purse'
import { ThemedBackdrop } from '../shared/ThemedBackdrop'
import { UnitDetailPanel } from '../shared/UnitDetailPanel'
import { UnitPortrait } from '../shared/UnitPortrait'
import { RarityBadge, TraitIcon } from './heroIcons'
import { EMPTY_HERO_FILTER, filterHeroes, rarityColor, type HeroEntry, type HeroFilter, type HeroSide, type HeroStateFilter } from './heroTypes'
import '../lobby/lobby.css'
import './heroes.css'
import '../shared/overlays.css'
import '../shared/sheets.css'

const RARITIES = Object.keys(RARITY_TAG_CLASS) as RarityType[]
const TRAITS: ClassificationType[] = ['Red', 'Floating', 'Black', 'Angel', 'Alien', 'Zombie', 'Relic', 'Traitless']
const ABILITIES: CatFilterAbility[] = ['Weaken', 'Freeze', 'Slow', 'Curse', 'Critical', 'MultiHit']
const STATES: HeroStateFilter[] = ['all', 'owned', 'team']
const NO_SCENES: string[] = []

function HeroCard({ entry, side, newScenes, onOpen }: { entry: HeroEntry; side: HeroSide; newScenes: number; onOpen: () => void }) {
  const { t } = useTranslation()
  const { rarity } = useBrand()
  const owned = useMetaStore((state) => state.ownedCats[entry.cat.id])
  const { cat, locked, inTeam } = entry
  const rarityName = side === 'ally' && cat.rarity ? rarity(cat.rarity) : undefined
  const style = { '--hero-rarity': side === 'ally' ? rarityColor(cat.rarity) : 'var(--ui-accent-danger)' } as CSSProperties

  if (locked) {
    const label = side === 'ally' ? t('heroes.locked') : t('heroes.unseen')
    return (
      <div className="hero-card hero-card--locked" style={style} data-rarity={cat.rarity} role="img" aria-label={rarityName ? `${label}, ${rarityName}` : label}>
        <span className="hero-card__art hero-silhouette">
          <UnitPortrait catId={cat.id} role={side} />
        </span>
        <span className="hero-card__plate">
          <small>{t('heroes.undiscovered')}</small>
        </span>
        {side === 'ally' && cat.rarity && <RarityBadge rarity={cat.rarity} />}
      </div>
    )
  }
  return (
    <button className="hero-card" style={style} data-rarity={side === 'ally' ? cat.rarity : undefined} onClick={onOpen}>
      <span className="hero-card__art">
        <UnitPortrait catId={cat.id} role={side} />
      </span>
      <span className="hero-card__plate">
        <strong>{tn(cat.name)}</strong>
        {rarityName && <span className="sr-only">{rarityName}</span>}
        {newScenes > 0 && <em>{t('heroes.new')}</em>}
      </span>
      <span className="hero-card__level">{side === 'ally' && owned ? `${t('heroes.level')} ${formatCatLevel(owned)}` : t(`trait.${cat.classification}`)}</span>
      {inTeam && (
        <span className="hero-card__team" role="img" aria-label={t('heroes.state.team')}>
          <Users size={16} aria-hidden="true" />
        </span>
      )}
      {side === 'ally' && cat.rarity ? (
        <RarityBadge rarity={cat.rarity} />
      ) : (
        <span className="hero-card__trait">
          <TraitIcon trait={cat.classification} size={28} />
        </span>
      )}
    </button>
  )
}

export function HeroGallery({ initialSide = 'ally' }: { initialSide?: HeroSide }) {
  const { t } = useTranslation()
  const { rarity } = useBrand()
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const encountered = useMetaStore((state) => state.encounteredEnemyCatIds)
  const teamIds = useMetaStore((state) => state.activeTeamCatIds)
  const seenScenes = useMetaStore((state) => state.settings.seenScenes) ?? NO_SCENES
  const [side, setSide] = useState<HeroSide>(initialSide)
  const [filter, setFilter] = useState<HeroFilter>(EMPTY_HERO_FILTER)
  const [detail, setDetail] = useState<string | null>(null)
  const change = (part: Partial<HeroFilter>) => setFilter((current) => ({ ...current, ...part }))

  const entries = useMemo(() => {
    const toEntry = (cat: Cat): HeroEntry =>
      side === 'ally'
        ? { cat, locked: !(cat.id in ownedCats), level: ownedCats[cat.id]?.level ?? 0, inTeam: teamIds.includes(cat.id) }
        : { cat, locked: !encountered.includes(cat.id), level: 0, inTeam: false }
    const all = (side === 'ally' ? getAllies() : getWaveEnemies()).map(toEntry)
    return side === 'ally' ? [...all.filter((entry) => !entry.locked), ...all.filter((entry) => entry.locked)] : all
  }, [side, ownedCats, encountered, teamIds])
  const visible = useMemo(() => filterHeroes(entries, filter, side), [entries, filter, side])

  const changeSide = (next: HeroSide) => {
    setSide(next)
    setFilter(EMPTY_HERO_FILTER)
  }

  return (
    <main className="page hero-gallery">
      <ThemedBackdrop id="ciudadela" />
      <header className="page__head">
        <h1>{t('lobby.heroes')}</h1>
        <Purse items={['coin', 'np']} />
      </header>
      <div className="page__body">
      <div className="hero-filters lobby-glass">
        <div className="hero-filters__row">
          {(['ally', 'enemy'] as const).map((id) => (
            <button key={id} className={`btn${side === id ? ' btn-primary' : ''}`} aria-pressed={side === id} onClick={() => changeSide(id)}>
              {id === 'ally' ? t('heroes.allies') : t('heroes.enemies')}
            </button>
          ))}
          {side === 'ally' && (
            <select aria-label={t('heroes.anyRarity')} value={filter.rarities[0] ?? ''} onChange={(event) => change({ rarities: event.target.value ? [event.target.value as RarityType] : [] })}>
              <option value="">{t('heroes.anyRarity')}</option>
              {RARITIES.map((id) => (
                <option key={id} value={id}>
                  {rarity(id)}
                </option>
              ))}
            </select>
          )}
          <select aria-label={t('heroes.ability')} value={filter.ability ?? ''} onChange={(event) => change({ ability: (event.target.value || null) as CatFilterAbility | null })}>
            <option value="">{t('heroes.anyAbility')}</option>
            {ABILITIES.map((id) => (
              <option key={id} value={id}>
                {t(`ability.${id}`)}
              </option>
            ))}
          </select>
          {side === 'ally' && (
            <select aria-label={t('heroes.state')} value={filter.state} onChange={(event) => change({ state: event.target.value as HeroStateFilter })}>
              {STATES.map((id) => (
                <option key={id} value={id}>
                  {t(`heroes.state.${id}`)}
                </option>
              ))}
            </select>
          )}
          <span className="hero-gallery__count" role="status">
            {visible.length} {t('heroes.of')} {entries.length}
          </span>
        </div>
        <div className="hero-filters__chips" role="group" aria-label={t('heroes.trait')}>
          {TRAITS.map((id) => (
            <button key={id} className="hero-chip" aria-pressed={filter.trait === id} onClick={() => change({ trait: filter.trait === id ? null : id })}>
              <TraitIcon trait={id} size={28} />
              {t(`trait.${id}`)}
            </button>
          ))}
          <button className="hero-chip" aria-pressed={filter.mode === 'OR'} onClick={() => change({ mode: filter.mode === 'AND' ? 'OR' : 'AND' })}>
            {filter.mode === 'AND' ? t('heroes.mode.and') : t('heroes.mode.or')}
          </button>
          {side === 'ally' && (
            <button className="hero-chip" aria-pressed={filter.sortByLevel} onClick={() => change({ sortByLevel: !filter.sortByLevel })}>
              {t('heroes.sort')}
            </button>
          )}
          <button className="hero-chip" onClick={() => setFilter(EMPTY_HERO_FILTER)}>
            {t('heroes.clear')}
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="hero-empty">
          <p>{t('heroes.none')}</p>
          <button className="btn btn-primary" onClick={() => setFilter(EMPTY_HERO_FILTER)}>
            {t('heroes.clear')}
          </button>
        </div>
      ) : (
        <ul className="hero-grid">
          {visible.map((entry) => (
            <li key={entry.cat.id}>
              <HeroCard
                entry={entry}
                side={side}
                newScenes={entry.locked ? 0 : countNewScenes(entry.cat.id, side === 'ally' ? entry.level : null, seenScenes)}
                onOpen={() => setDetail(entry.cat.id)}
              />
            </li>
          ))}
        </ul>
      )}
      </div>
      {detail && <UnitDetailPanel key={detail} catId={detail} side={side} onClose={() => setDetail(null)} />}
    </main>
  )
}
