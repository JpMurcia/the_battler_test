import { tn } from '../i18n/content'
import { Info, Sparkles } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { GACHA_BANNERS, GACHA_MULTI_ROLL_COST, GACHA_POOL, GACHA_SINGLE_ROLL_COST, type GachaBanner } from '../data/gacha'
import type { TranslationKey } from '../i18n/translations'
import { useTranslation } from '../i18n/useTranslation'
import { useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import { catNameOf, featuredOf, mainCastOf, markNew, type CapsuleRow } from './capsule/capsuleModel'
import { RevealOverlay } from './capsule/RevealOverlay'
import { RarityBadge } from './heroes/heroIcons'
import { rarityColor } from './heroes/heroTypes'
import { UiIcon } from './lobby/UiIcon'
import { PanelOverlay } from './shared/PanelOverlay'
import { Purse } from './shared/Purse'
import { ThemedBackdrop } from './shared/ThemedBackdrop'
import { UnitPortrait } from './shared/UnitPortrait'
import './lobby/lobby.css'
import './heroes/heroes.css'
import './shared/overlays.css'
import './shared/sheets.css'
import './capsule/capsule.css'

interface Reveal {
  rows: CapsuleRow[]
  isNew: boolean[]
}

const percent = (value: number) => `${Math.round(value * 100) / 100}%`

function RatesDialog({ banner, onClose }: { banner: GachaBanner; onClose: () => void }) {
  const { t } = useTranslation()
  const { rarity } = useBrand()
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const featured = featuredOf(banner).map(({ catId }) => catId)
  const odds = banner.odds.filter((entry) => entry.percent > 0 && GACHA_POOL[entry.rarity].length > 0)
  return (
    <PanelOverlay labelledBy={t('gacha.rates')} onClose={onClose} wide>
      <div className="sheet capsule-rates">
        <h1>
          {t('gacha.rates')}: {tn(banner.name)}
        </h1>
        <div className="sheet__body">
          <div className="capsule-rates__split" aria-hidden="true">
            {odds.map((entry) => (
              <i key={entry.rarity} style={{ '--hero-rarity': rarityColor(entry.rarity), flexGrow: entry.percent } as CSSProperties} />
            ))}
          </div>
          <div className="capsule-rates__groups">
            {odds.map((entry) => {
              const pool = GACHA_POOL[entry.rarity]
              return (
                <section key={entry.rarity} style={{ '--hero-rarity': rarityColor(entry.rarity) } as CSSProperties}>
                  <header>
                    <RarityBadge rarity={entry.rarity} />
                    <h2>{rarity(entry.rarity)}</h2>
                    <span>
                      {pool.filter((catId) => catId in ownedCats).length} {t('heroes.of')} {pool.length} {t('gacha.obtained')}
                    </span>
                    <b>{percent(entry.percent)}</b>
                  </header>
                  <ul>
                    {pool.map((catId) => {
                      const owned = catId in ownedCats
                      return (
                        <li key={catId}>
                          <span className="capsule-rates__art">
                            <UnitPortrait catId={catId} role="ally" face />
                            {featured.includes(catId) && <em>{t('gacha.featuredTag')}</em>}
                          </span>
                          <b>{catNameOf(catId)}</b>
                          {pool.length > 1 && <small>{percent(entry.percent / pool.length)}</small>}
                          <small className={owned ? 'capsule-rates__owned' : undefined}>{t(owned ? 'hero.owned' : 'hero.missing')}</small>
                        </li>
                      )
                    })}
                  </ul>
                </section>
              )
            })}
          </div>
          <p className="sheet__dim">{t('gacha.ratesNote')}</p>
        </div>
      </div>
    </PanelOverlay>
  )
}

function RollTab({ onRevealed }: { onRevealed: (reveal: Reveal) => void }) {
  const { t } = useTranslation()
  const { rarity } = useBrand()
  const credits = useMetaStore((state) => state.gachaCurrency)
  const [bannerId, setBannerId] = useState(GACHA_BANNERS[0].id)
  const [rolling, setRolling] = useState(false)
  const [failed, setFailed] = useState(false)
  const [ratesOpen, setRatesOpen] = useState(false)
  const banner = GACHA_BANNERS.find((candidate) => candidate.id === bannerId) ?? GACHA_BANNERS[0]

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
            {tn(candidate.name)}
          </button>
        ))}
      </nav>
      <section className={`capsule-hero capsule-hero--${banner.id}`} aria-label={tn(banner.name)}>
        {/* Solo los principales; la lista completa, con iconos, en «Ver tasas». */}
        <ul className="capsule-hero__cast" aria-label={t('gacha.winnable')}>
          {mainCastOf(banner).map(({ catId, rarity: catRarity, secret }) => (
            <li
              key={catId}
              className={secret ? 'capsule-hero__secret' : undefined}
              title={secret ? rarity(catRarity) : catNameOf(catId)}
              style={{ '--hero-rarity': rarityColor(catRarity) } as CSSProperties}
            >
              <UnitPortrait catId={catId} role="ally" />
              <span className="sr-only">{secret ? `${rarity(catRarity)} ?` : catNameOf(catId)}</span>
            </li>
          ))}
        </ul>
        <div className="capsule-hero__text">
          <h2>{tn(banner.name)}</h2>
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
                    <Sparkles size={16} aria-hidden="true" />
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

export function GachaScreen({ onOpenStorage }: { onOpenStorage?: () => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const pendingCount = useMetaStore((state) => state.gachaStorage.length)
  const [reveal, setReveal] = useState<Reveal | null>(null)

  return (
    <main className="page capsule-page">
      <ThemedBackdrop id="ciudadela" />
      <header className="page__head">
        <h1>{text(brand.sections.capsule)}</h1>
        {onOpenStorage && (
          <button className="btn" onClick={onOpenStorage}>
            <UiIcon name="storage" size={24} />
            {t('gacha.storage')} ({pendingCount})
          </button>
        )}
        <Purse items={['credits', 'np']} />
      </header>
      <RollTab onRevealed={setReveal} />
      {reveal && <RevealOverlay {...reveal} onClose={() => setReveal(null)} />}
    </main>
  )
}
