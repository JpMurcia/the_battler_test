import { tn } from '../../i18n/content'
import { ImageIcon } from 'lucide-react'
import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { CATS, type EvolutionStage } from '../../data/cats'
import { countNewScenes, getPresentation, scenesOpenedAt, type PresentationScene } from '../../data/unitPresentation'
import { BACKDROP_IDS } from '../../game/lobby/backdrops'
import { canRenderStage } from '../../game/lobby/canRenderStage'
import type { PoseRequest, ShowcasePoseName } from '../../game/lobby/poses'
import { useTranslation } from '../../i18n/useTranslation'
import { MAX_TEAM_ROSTER_SIZE, useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { useTheme } from '../../theme/useTheme'
import { ComicViewer } from '../heroes/ComicViewer'
import { ExtrasTab, GalleryTab, StatsTab, StoryTab } from '../heroes/HeroTabs'
import { FORM_ORDER, formsOf, rarityColor, type HeroSide } from '../heroes/heroTypes'
import { RarityBadge } from '../heroes/heroIcons'
import { UpgradeView } from '../heroes/UpgradeView'
import { useUpgrade } from '../heroes/useUpgrade'
import { UiIcon, type UiIconName } from '../lobby/UiIcon'
import { useLobby } from '../lobby/useLobby'
import { LazyStage } from './LazyStage'
import { PanelOverlay } from './PanelOverlay'
import { UnitPortrait } from './UnitPortrait'
import '../lobby/lobby.css'
import '../heroes/heroes.css'

/**
 * specs/030-filtro-detalle-unidad (US2), rehecha en specs/048 como ficha a pantalla completa. Compartida por la galería
 * y Equipar. Un enemigo enseña solo sus datos base: sin nivel, formas ni Mejorar.
 */

type TabId = 'stats' | 'story' | 'gallery' | 'extras'
const TABS: { id: TabId; icon: UiIconName }[] = [
  { id: 'stats', icon: 'chart' },
  { id: 'story', icon: 'book' },
  { id: 'gallery', icon: 'photo' },
  { id: 'extras', icon: 'star' },
]
const POSES: ShowcasePoseName[] = ['idle', 'attack', 'hit', 'spawn']
const NO_SCENES: string[] = []

interface UnitDetailPanelProps {
  catId: string
  onClose: () => void
  side?: HeroSide
  /** Avisa a quien tenga una selección de equipo sin confirmar (Equipar). */
  onTeamChange?: (catId: string, inTeam: boolean) => void
}

export function UnitDetailPanel({ catId, onClose, side = 'ally', onTeamChange }: UnitDetailPanelProps) {
  const cat = CATS.find((candidate) => candidate.id === catId)
  const owned = useMetaStore((state) => state.ownedCats[catId])
  const encountered = useMetaStore((state) => state.encounteredEnemyCatIds.includes(catId))
  if (!cat || (side === 'ally' ? !owned : !encountered)) return null
  return <HeroSheet cat={cat} side={side} onClose={onClose} onTeamChange={onTeamChange} />
}

function HeroSheet({ cat, side, onClose, onTeamChange }: { cat: (typeof CATS)[number]; side: HeroSide } & Pick<UnitDetailPanelProps, 'onClose' | 'onTeamChange'>) {
  const { t } = useTranslation()
  const { brand, text, rarity } = useBrand()
  const { theme } = useTheme()
  const { lobby, ownedCatIds, saveLobby } = useLobby()
  const upgrade = useUpgrade(cat)
  const seenScenes = useMetaStore((state) => state.settings.seenScenes) ?? NO_SCENES
  const activeTeamCatIds = useMetaStore((state) => state.activeTeamCatIds)
  const upgradeCat = useMetaStore((state) => state.upgradeCat)
  const evolveCat = useMetaStore((state) => state.evolveCat)
  const setActiveTeam = useMetaStore((state) => state.setActiveTeam)
  const updateSettings = useMetaStore((state) => state.updateSettings)

  const isAlly = side === 'ally'
  const level = isAlly ? upgrade.level : null
  const forms = formsOf(cat)
  const [form, setForm] = useState<EvolutionStage>(isAlly ? upgrade.stage : 'Base')
  const [tab, setTab] = useState<TabId>('stats')
  const [upgrading, setUpgrading] = useState(false)
  const [message, setMessage] = useState('')
  const [celebration, setCelebration] = useState(0)
  const [variantId, setVariantId] = useState<string | null>(null)
  const [viewing, setViewing] = useState<PresentationScene | null>(null)
  const [backdropId, setBackdropId] = useState(lobby.backdropId)
  const [stageOk, setStageOk] = useState(canRenderStage)
  const zoneRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const poseRef = useRef<PoseRequest>({ name: 'idle', count: 0 })
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({})

  const newScenes = countNewScenes(cat.id, level, seenScenes)
  const hueShift = getPresentation(cat.id).variants?.find((variant) => variant.id === variantId)?.hueShift ?? 0
  // Sin equipo guardado la batalla usa los primeros obtenidos: ese es el equipo de partida.
  const team = activeTeamCatIds.length > 0 ? activeTeamCatIds : ownedCatIds.slice(0, MAX_TEAM_ROSTER_SIZE)
  const inTeam = team.includes(cat.id)
  const ready = upgrade.canLevel || upgrade.canEvolve

  const pose = (name: ShowcasePoseName) => {
    poseRef.current = { name, count: poseRef.current.count + 1 }
  }
  const show = (id: TabId) => {
    setUpgrading(false)
    setTab(id)
    if (bodyRef.current) bodyRef.current.scrollTop = 0
  }
  const openUpgrade = () => {
    setUpgrading(true)
    if (bodyRef.current) bodyRef.current.scrollTop = 0
  }

  const levelUp = () => {
    if (!upgradeCat(cat.id)) return
    const opened = scenesOpenedAt(cat.id, upgrade.level + 1)
    setMessage(opened.length > 0 ? `${t('hero.newScene')}: ${opened.map(({ title }) => title).join(', ')}` : `${t('hero.leveled')}: ${upgrade.level + 1}`)
    setCelebration((count) => count + 1)
  }
  const evolve = () => {
    const next = upgrade.nextStage
    if (!next || !evolveCat(cat.id)) return
    setForm(next)
    setMessage(`${t('hero.awakened')}: ${t(`hero.form.${next}`)}`)
    setCelebration((count) => count + 1)
    pose('spawn')
  }
  const toggleTeam = () => {
    if (inTeam && team.length === 1) return setMessage(t('hero.teamEmpty'))
    if (!inTeam && team.length >= MAX_TEAM_ROSTER_SIZE) return setMessage(t('hero.teamFull'))
    setMessage('')
    setActiveTeam(inTeam ? team.filter((id) => id !== cat.id) : [...team, cat.id])
    onTeamChange?.(cat.id, !inTeam)
  }
  const view = (scene: PresentationScene) => {
    setViewing(scene)
    if (!seenScenes.includes(scene.id)) updateSettings({ seenScenes: [...seenScenes, scene.id] })
  }
  const handleTabKeys = (event: KeyboardEvent) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (step === 0) return
    const { id } = TABS[(TABS.findIndex((item) => item.id === tab) + step + TABS.length) % TABS.length]
    show(id)
    tabRefs.current[id]?.focus()
  }

  const rarityLabel = isAlly && cat.rarity ? rarity(cat.rarity) : null

  return (
    <PanelOverlay page labelledBy={tn(cat.name)} onClose={onClose}>
      <LazyStage
        scene={{ kind: 'showcase', catId: cat.id, role: side, form: FORM_ORDER.indexOf(form), hueShift }}
        backdropId={backdropId}
        theme={theme}
        paused={viewing !== null}
        zoneRef={zoneRef}
        poseRef={poseRef}
        onFail={() => setStageOk(false)}
      />
      <div className="hero-sheet" style={{ '--hero-rarity': isAlly ? rarityColor(cat.rarity) : 'var(--ui-accent-danger)' } as CSSProperties}>
        <header className="hero-sheet__head">
          <h2>{tn(cat.name)}</h2>
          {rarityLabel && cat.rarity && (
            <span className="hero-sheet__rarity">
              <RarityBadge rarity={cat.rarity} />
              {rarityLabel}
            </span>
          )}
          {isAlly && (
            <div className="hero-sheet__actions">
              <button className="btn" disabled={lobby.mode === 'hero' && lobby.heroCatId === cat.id} onClick={() => saveLobby({ heroCatId: cat.id, mode: 'hero' })}>
                {lobby.mode === 'hero' && lobby.heroCatId === cat.id ? t('hero.inLobby') : t('hero.toLobby')}
              </button>
              <button className="btn" onClick={toggleTeam}>
                {inTeam ? t('hero.removeTeam') : t('hero.addTeam')}
              </button>
            </div>
          )}
        </header>

        <section className="hero-show" aria-label={tn(cat.name)}>
          <div ref={zoneRef} className="hero-show__zone">
            {!stageOk && <UnitPortrait catId={cat.id} role={side} form={form} />}
            {celebration > 0 && <span key={celebration} className="hero-show__flash" aria-hidden="true" />}
          </div>
          <p className="hero-show__message" role="status">
            {message}
          </p>
          {stageOk && (
            <div className="hero-show__row" role="group" aria-label={t('hero.poses')}>
              {POSES.map((name) => (
                <button key={name} className="btn" onClick={() => pose(name)}>
                  {t(`hero.pose.${name}`)}
                </button>
              ))}
              <button
                className="btn btn-icon"
                aria-label={t('lobby.backdrop')}
                onClick={() => setBackdropId(BACKDROP_IDS[(BACKDROP_IDS.indexOf(backdropId) + 1) % BACKDROP_IDS.length])}
              >
                <ImageIcon size={18} aria-hidden="true" />
              </button>
            </div>
          )}
          {isAlly && forms.length > 1 && (
            <div className="hero-show__row" role="group" aria-label={t('hero.forms')}>
              {forms.map((id) => {
                const open = FORM_ORDER.indexOf(id) <= FORM_ORDER.indexOf(upgrade.stage)
                const name = t(`hero.form.${id}`)
                return (
                  <button
                    key={id}
                    className={`hero-form${form === id ? ' hero-form--on' : ''}`}
                    aria-pressed={open ? form === id : undefined}
                    aria-label={open ? name : `${name}, ${t('hero.formLocked')}`}
                    onClick={() => (open ? setForm(id) : openUpgrade())}
                  >
                    <span className={open ? 'hero-form__art' : 'hero-form__art hero-silhouette'}>
                      <UnitPortrait catId={cat.id} role="ally" form={id} />
                    </span>
                    {!open && (
                      <span className="hero-form__lock">
                        <UiIcon name="lock" size={26} />
                      </span>
                    )}
                    {name}
                  </button>
                )
              })}
            </div>
          )}
        </section>

        <section className="hero-info lobby-glass">
          <div className="hero-tabs" role="tablist" aria-label={tn(cat.name)} onKeyDown={handleTabKeys}>
            {TABS.map(({ id, icon }) => {
              const selected = !upgrading && tab === id
              return (
                <button
                  key={id}
                  id={`hero-tab-${id}`}
                  ref={(node) => {
                    tabRefs.current[id] = node
                  }}
                  role="tab"
                  aria-selected={selected}
                  aria-controls="hero-tabpanel"
                  tabIndex={tab === id ? 0 : -1}
                  onClick={() => show(id)}
                >
                  <UiIcon name={icon} size={28} />
                  <span>{t(`hero.tab.${id}`)}</span>
                  {id === 'gallery' && newScenes > 0 && (
                    <span className="hub-dock__badge">
                      {newScenes}
                      <span className="sr-only"> {t('heroes.new')}</span>
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          <div ref={bodyRef} id="hero-tabpanel" className="hero-body" {...(upgrading ? { role: 'region', 'aria-label': t('hero.upgrade') } : { role: 'tabpanel', 'aria-labelledby': `hero-tab-${tab}` })} tabIndex={0}>
            {upgrading ? (
              <UpgradeView cat={cat} upgrade={upgrade} onEvolve={evolve} />
            ) : tab === 'stats' ? (
              <StatsTab cat={cat} form={form} side={side} />
            ) : tab === 'story' ? (
              <StoryTab cat={cat} awakened={isAlly ? upgrade.stage : 'True'} />
            ) : tab === 'gallery' ? (
              <GalleryTab cat={cat} level={level} seen={seenScenes} onView={view} />
            ) : (
              <ExtrasTab cat={cat} side={side} variantId={variantId} onVariant={setVariantId} />
            )}
          </div>
          {isAlly &&
            (upgrading ? (
              <button data-sfx="upgrade" className="lobby-cta hero-cta" disabled={!upgrade.canLevel} onClick={levelUp}>
                {t('hero.levelUp')}
                <small>
                  {upgrade.atCap ? t('hero.maxLevel') : upgrade.canLevel ? `${upgrade.cost} ${text(brand.currencies.coin)}` : `${t('hero.notEnough')}: ${upgrade.cost} ${text(brand.currencies.coin)}`}
                </small>
              </button>
            ) : (
              <button className="lobby-cta hero-cta" onClick={openUpgrade}>
                <span>
                  <UiIcon name="up" size={26} /> {t('hero.upgrade')}
                </span>
                <small>{ready ? t('hero.upgradeReady') : `${t('heroes.level')} ${upgrade.level}`}</small>
              </button>
            ))}
        </section>
      </div>
      {viewing && <ComicViewer scene={viewing} onClose={() => setViewing(null)} />}
    </PanelOverlay>
  )
}
