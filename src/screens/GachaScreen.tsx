import { ArrowLeft, Gem, Info, Sparkles } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { GACHA_BANNERS, GACHA_MULTI_ROLL_COST, GACHA_POOL, GACHA_SINGLE_ROLL_COST, type GachaBanner } from '../data/gacha'
import type { TranslationKey } from '../i18n/translations'
import { useTranslation } from '../i18n/useTranslation'
import { useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import type { Screen } from '../types/screen'
import { CapsuleGrid } from './capsule/CapsuleGrid'
import { bannerBackdrop, catNameOf, featuredOf, markNew, type CapsuleRow } from './capsule/capsuleModel'
import { RevealOverlay } from './capsule/RevealOverlay'
import { RarityIcon } from './heroes/heroIcons'
import { rarityColor } from './heroes/heroTypes'
import { PanelOverlay } from './shared/PanelOverlay'
import { ThemedBackdrop } from './shared/ThemedBackdrop'
import { UnitPortrait } from './shared/UnitPortrait'
import './lobby/lobby.css'
import './heroes/heroes.css'
import './shared/overlays.css'
import './capsule/capsule.css'

interface GachaScreenProps {
  onNavigate: (screen: Screen) => void
  /** specs/026: el dock "Almacén" abre directamente esa pestaña. */
  initialTab?: 'roll' | 'storage'
}

interface Reveal {
  rows: CapsuleRow[]
  isNew: boolean[]
}

function RatesDialog({ banner, onClose }: { banner: GachaBanner; onClose: () => void }) {
  const { t } = useTranslation()
  const { rarity } = useBrand()
  const odds = banner.odds.filter((entry) => entry.percent > 0 && GACHA_POOL[entry.rarity].length > 0)
  return (
    <PanelOverlay labelledBy={t('gacha.rates')} onClose={onClose} compact>
      <div className="capsule-rates">
        <h2>{banner.name}</h2>
        <p>{t('gacha.ratesNote')}</p>
        {odds.map((entry) => (
          <section key={entry.rarity} style={{ '--hero-rarity': rarityColor(entry.rarity) } as CSSProperties}>
            <h3>
              <RarityIcon rarity={entry.rarity} /> <span>{rarity(entry.rarity)}</span> <b>{entry.percent}%</b>
            </h3>
            <ul>
              {GACHA_POOL[entry.rarity].map((catId) => (
                <li key={catId} title={catNameOf(catId)}>
                  <UnitPortrait catId={catId} role="ally" />
                  <span className="sr-only">{catNameOf(catId)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PanelOverlay>
  )
}

function RollTab({ onRevealed }: { onRevealed: (reveal: Reveal) => void }) {
  const { t } = useTranslation()
  const credits = useMetaStore((state) => state.gachaCurrency)
  const [bannerId, setBannerId] = useState(GACHA_BANNERS[0].id)
  const [rolling, setRolling] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ratesOpen, setRatesOpen] = useState(false)
  const banner = GACHA_BANNERS.find((candidate) => candidate.id === bannerId) ?? GACHA_BANNERS[0]
  const featured = featuredOf(banner)

  const roll = async (multi: boolean) => {
    if (rolling) return
    setRolling(true)
    setFailed(false)
    const { gachaStorage, ownedCats, rollGachaMulti, rollGachaSingle } = useMetaStore.getState()
    const ownedIds = Object.keys(ownedCats)
    const pendingIds = gachaStorage.map((row) => row.catId)
    try {
      const results = multi ? await rollGachaMulti(banner.id) : await rollGachaSingle(banner.id)
      if (results) {
        // Ya guardadas: las filas nuevas son las últimas del almacén, en el orden de la tirada (FR-006).
        const rows = useMetaStore.getState().gachaStorage.slice(Array.isArray(results) ? -results.length : -1)
        onRevealed({ rows, isNew: markNew(rows, ownedIds, pendingIds) })
      }
    } catch {
      setFailed(true)
    }
    setRolling(false)
  }

  return (
    <div className="capsule-roll">
      <nav className="capsule-banners" aria-label={t('gacha.banners')}>
        {GACHA_BANNERS.map((candidate) => (
          <button key={candidate.id} className="capsule-banner-tab" aria-pressed={candidate.id === banner.id} onClick={() => setBannerId(candidate.id)}>
            {candidate.name}
          </button>
        ))}
      </nav>
      <section className="capsule-hero" aria-label={banner.name}>
        <ThemedBackdrop id={bannerBackdrop(banner)} />
        <ul className="capsule-hero__cast" aria-label={t('gacha.featured')}>
          {featured.map(({ catId, rarity }, index) => (
            <li key={catId} className={index === 0 ? 'capsule-hero__main' : undefined} style={{ '--hero-rarity': rarityColor(rarity) } as CSSProperties}>
              <UnitPortrait catId={catId} role="ally" />
              <span>{catNameOf(catId)}</span>
            </li>
          ))}
        </ul>
        <div className="capsule-hero__text">
          <h2>{banner.name}</h2>
          <p>{t(`gacha.tagline.${banner.id}` as TranslationKey)}</p>
        </div>
        <div className="capsule-hero__foot">
          <button className="btn" onClick={() => setRatesOpen(true)}>
            <Info size={16} aria-hidden="true" />
            {t('gacha.rates')}
          </button>
          <div className="capsule-hero__rolls">
            {([false, true] as const).map((multi) => {
              const cost = multi ? GACHA_MULTI_ROLL_COST : GACHA_SINGLE_ROLL_COST
              const missing = cost - credits
              return (
                <span key={cost}>
                  <button className={`btn${multi ? ' btn-primary' : ''}`} disabled={rolling || missing > 0} onClick={() => void roll(multi)}>
                    {multi ? t('gacha.multi') : t('gacha.single')} ({cost})
                  </button>
                  {missing > 0 && (
                    <small>
                      {t('gacha.missing')} {missing} {t('gacha.missingUnit')}
                    </small>
                  )}
                </span>
              )
            })}
          </div>
        </div>
      </section>
      {failed && <p role="alert">{t('gacha.error')}</p>}
      {ratesOpen && <RatesDialog banner={banner} onClose={() => setRatesOpen(false)} />}
    </div>
  )
}

function StorageTab({ onRoll }: { onRoll: () => void }) {
  const { t } = useTranslation()
  const rows = useMetaStore((state) => state.gachaStorage)
  const ownedCats = useMetaStore((state) => state.ownedCats)
  if (rows.length === 0) {
    return (
      <div className="hero-empty">
        <p>{t('gacha.empty')}</p>
        <button className="btn btn-primary" onClick={onRoll}>
          {t('gacha.roll')}
        </button>
      </div>
    )
  }
  return <CapsuleGrid rows={rows} isNew={markNew(rows, Object.keys(ownedCats))} />
}

export function GachaScreen({ onNavigate, initialTab = 'roll' }: GachaScreenProps) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const credits = useMetaStore((state) => state.gachaCurrency)
  const np = useMetaStore((state) => state.npCurrency)
  const pendingCount = useMetaStore((state) => state.gachaStorage.length)
  const [tab, setTab] = useState(initialTab)
  const [reveal, setReveal] = useState<Reveal | null>(null)

  return (
    <main className="screen capsule-screen">
      <header className="capsule-head">
        <button className="btn btn-ghost btn-icon" onClick={() => onNavigate('MainMenu')} aria-label={t('ui.back')}>
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <h1>{text(brand.sections.capsule)}</h1>
        <span className="hud-chip" title={t('gacha.credits')}>
          <Sparkles size={16} aria-hidden="true" color="var(--ui-accent-special)" />
          <span className="sr-only">{t('gacha.credits')}: </span>
          {credits}
        </span>
        <span className="hud-chip" title={text(brand.currencies.np)}>
          <Gem size={16} aria-hidden="true" color="var(--ui-accent-gold)" />
          <span className="sr-only">{text(brand.currencies.np)}: </span>
          {np}
        </span>
        <span className="capsule-head__tabs">
          <button className={`btn${tab === 'roll' ? ' btn-primary' : ''}`} aria-pressed={tab === 'roll'} onClick={() => setTab('roll')}>
            {t('gacha.roll')}
          </button>
          <button className={`btn${tab === 'storage' ? ' btn-primary' : ''}`} aria-pressed={tab === 'storage'} onClick={() => setTab('storage')}>
            {t('gacha.storage')} ({pendingCount})
          </button>
        </span>
      </header>
      {tab === 'roll' ? <RollTab onRevealed={setReveal} /> : <StorageTab onRoll={() => setTab('roll')} />}
      {reveal && <RevealOverlay {...reveal} onClose={() => setReveal(null)} />}
    </main>
  )
}
