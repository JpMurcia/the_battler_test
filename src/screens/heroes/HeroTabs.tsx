import { Coins, Crosshair, Footprints, Heart, Hourglass, Lock, ShieldCheck, Sparkles, Swords, Target, Zap, type LucideIcon } from 'lucide-react'
import { CATS, getEffectiveCatStats, type Cat, type EvolutionStage } from '../../data/cats'
import { CAT_COMBOS, getComboMemberStatus } from '../../data/catCombos'
import { getPresentation, isSceneOpen, type PresentationScene } from '../../data/unitPresentation'
import { effectiveLevelOf } from '../../data/unitLevels'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { describeAbility, describeImmunities } from '../shared/abilityLabels'
import { UnitPortrait } from '../shared/UnitPortrait'
import { ComicPanel } from './ComicPanel'
import { TraitIcon } from './heroIcons'
import { FORM_ORDER, formsOf, type HeroSide } from './heroTypes'

const round = (value: number) => Math.round(value * 10) / 10
/** Tope de cada barra: el mayor valor del catálogo, para que las barras sean comparables. */
const MAX = {
  hp: Math.max(...CATS.map((cat) => cat.hp)),
  damage: Math.max(...CATS.map((cat) => cat.damage)),
  range: Math.max(...CATS.map((cat) => cat.attackRange)),
  speed: Math.max(...CATS.map((cat) => cat.speed)),
}

function Stat({ icon: Icon, name, value, ratio, id }: { icon: LucideIcon; name: string; value: string | number; ratio?: number; id?: string }) {
  return (
    <li className="hero-stat" data-testid={id}>
      <Icon size={22} aria-hidden="true" />
      <span>{name}</span>
      <b>{value}</b>
      {ratio !== undefined && (
        <span className="lobby-bar" aria-hidden="true">
          {/* Raíz: los valores del catálogo difieren en tres órdenes de magnitud. */}
          <i style={{ width: `${Math.min(100, Math.sqrt(ratio) * 100)}%` }} />
        </span>
      )}
    </li>
  )
}

export function StatsTab({ cat, form, side }: { cat: Cat; form: EvolutionStage; side: HeroSide }) {
  const owned = useMetaStore((state) => (side === 'ally' ? state.ownedCats[cat.id] : undefined))
  const { t } = useTranslation()
  const stats = getEffectiveCatStats(cat, form, effectiveLevelOf(owned))
  const dps = stats.damage / cat.attackIntervalSeconds
  const immunities = describeImmunities(cat.immuneAbilities)
  return (
    <>
      <ul className="hero-stats">
        <Stat icon={Heart} id="detail-stat-hp" name={t('hero.stat.hp')} value={round(stats.hp)} ratio={stats.hp / MAX.hp} />
        <Stat icon={Swords} id="detail-stat-damage" name={t('hero.stat.damage')} value={round(stats.damage)} ratio={stats.damage / MAX.damage} />
        <Stat icon={Zap} name={t('hero.stat.dps')} value={dps.toFixed(1)} />
        <Stat icon={Target} name={t('hero.stat.range')} value={cat.attackMinRange ? `${cat.attackRange} (${t('hero.stat.min')} ${cat.attackMinRange})` : cat.attackRange} ratio={MAX.range ? cat.attackRange / MAX.range : 0} />
        <Stat icon={Footprints} name={t('hero.stat.speed')} value={cat.speed} ratio={cat.speed / MAX.speed} />
        <Stat icon={Crosshair} name={t('hero.stat.attackType')} value={t(`ability.${cat.attackType}`)} />
        {side === 'ally' && <Stat icon={Coins} name={t('hero.stat.cost')} value={cat.cost} />}
        {side === 'ally' && <Stat icon={Hourglass} name={t('hero.stat.cooldown')} value={`${cat.cooldownSeconds}s`} />}
      </ul>
      {side === 'enemy' && <p className="hero-note">{t('hero.baseData')}</p>}
      <h3>{t('heroes.trait')}</h3>
      <p className="hero-chips">
        <span className="hero-chip">
          <TraitIcon trait={cat.classification} />
          {t(`trait.${cat.classification}`)}
        </span>
        {cat.specialClassification && <span className="hero-chip">{cat.specialClassification}</span>}
      </p>
      {((cat.abilities?.length ?? 0) > 0 || cat.appliesEffect) && (
        <>
          <h3>{t('hero.abilities')}</h3>
          <ul className="hero-abilities" aria-label={t('hero.abilities')}>
            {cat.abilities?.map((ability) => (
              <li key={describeAbility(ability)}>
                <Sparkles size={20} aria-hidden="true" />
                {describeAbility(ability)}
              </li>
            ))}
            {cat.appliesEffect && (
              <li>
                <Sparkles size={20} aria-hidden="true" />
                {t(`ability.${cat.appliesEffect.type}`)} ({cat.appliesEffect.durationSeconds}s)
              </li>
            )}
          </ul>
        </>
      )}
      {immunities !== '' && (
        <p className="hero-abilities__immune">
          <ShieldCheck size={20} aria-hidden="true" /> {t('hero.immune')}: {immunities}
        </p>
      )}
    </>
  )
}

export function StoryTab({ cat, awakened }: { cat: Cat; awakened: EvolutionStage }) {
  const { t } = useTranslation()
  const { quote, origin, lore, scenes } = getPresentation(cat.id)
  const forms = formsOf(cat)
  if (lore.length === 0) return <p className="hero-note">{t('hero.noStory')}</p>
  return (
    <>
      <blockquote className="hero-quote">
        «{quote}»<cite>{origin}</cite>
      </blockquote>
      <ol className="hero-story">
        {forms.map((form, index) => {
          const open = FORM_ORDER.indexOf(form) <= FORM_ORDER.indexOf(awakened)
          const panel = scenes[0]?.panels[0]
          return (
            <li key={form}>
              <span className="hero-story__art">{open && panel ? <ComicPanel panel={{ ...panel, backdrop: scenes[Math.min(index, scenes.length - 1)].panels[0].backdrop }} /> : <Lock size={30} aria-hidden="true" />}</span>
              <div>
                {forms.length > 1 && <b>{t(`hero.form.${form}`)}</b>}
                <p>{open ? (lore[index] ?? t('hero.noStory')) : t('hero.storyLocked')}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </>
  )
}

interface GalleryTabProps {
  cat: Cat
  /** Nulo = enemigo encontrado. */
  level: number | null
  seen: readonly string[]
  onView: (scene: PresentationScene) => void
}

export function GalleryTab({ cat, level, seen, onView }: GalleryTabProps) {
  const { t } = useTranslation()
  const { scenes } = getPresentation(cat.id)
  if (scenes.length === 0) return <p className="hero-note">{t('hero.noScenes')}</p>

  return (
      <ul className="hero-scenes">
        {scenes.map((scene) => {
          const open = isSceneOpen(scene, level)
          const body = (
            <>
              <span className={open ? 'hero-scene__art' : 'hero-scene__art hero-scene__art--blur'}>
                <ComicPanel panel={scene.panels[Math.min(1, scene.panels.length - 1)]} animated={open && scene.kind === 'animation'} />
              </span>
              {!open && <Lock className="hero-scene__lock" size={30} aria-hidden="true" />}
              <span className="hero-scene__text">
                <strong>{open ? scene.title : `${t('heroes.level')} ${scene.level}`}</strong>
                <small>
                  {t(`scene.${scene.kind}`)}
                  {open && !seen.includes(scene.id) && <em>{t('heroes.new')}</em>}
                </small>
              </span>
            </>
          )
          return (
            <li key={scene.id}>
              {open ? (
                <button className="hero-scene" onClick={() => onView(scene)}>
                  {body}
                </button>
              ) : (
                <div className="hero-scene">{body}</div>
              )}
            </li>
          )
        })}
      </ul>
  )
}

interface ExtrasTabProps {
  cat: Cat
  side: HeroSide
  variantId: string | null
  onVariant: (id: string | null) => void
}

export function ExtrasTab({ cat, side, variantId, onVariant }: ExtrasTabProps) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const teamIds = useMetaStore((state) => state.activeTeamCatIds)
  const combos = side === 'ally' ? CAT_COMBOS.filter((combo) => combo.memberCatIds.includes(cat.id)) : []
  const { variants = [], extraTags = {} } = getPresentation(cat.id)
  const tags = Object.entries(extraTags)
  if (combos.length + variants.length + tags.length === 0) return <p className="hero-note">{t('hero.noExtras')}</p>

  return (
    <>
      {combos.map((combo) => (
        <section key={combo.id} className="hero-combo">
          <h3>{combo.name}</h3>
          <p>
            +{Math.round((combo.bonus.value - 1) * 100)} % {combo.bonus.type === 'EnergyRegenMultiplier' ? t('hero.energyBonus') : text(brand.currencies.coin)}
          </p>
          <ul>
            {getComboMemberStatus(combo, Object.keys(ownedCats), teamIds).map((member) => (
              <li key={member.catId} className={member.owned ? undefined : 'hero-combo__missing'}>
                <UnitPortrait catId={member.catId} />
                <span>
                  {CATS.find((candidate) => candidate.id === member.catId)?.name}
                  <small>{member.selected ? t('hero.inTeam') : member.owned ? t('hero.owned') : t('hero.missing')}</small>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {variants.length > 0 && (
        <section className="hero-combo">
          <h3>{t('hero.variants')}</h3>
          <div className="hero-chips">
            {variants.map((variant) => (
              <button key={variant.id} className="hero-chip" aria-pressed={variantId === variant.id} onClick={() => onVariant(variantId === variant.id ? null : variant.id)}>
                {variant.name}
              </button>
            ))}
          </div>
        </section>
      )}
      {tags.map(([name, value]) => (
        <p key={name} className="hero-note">
          {name}: {value}
        </p>
      ))}
    </>
  )
}
