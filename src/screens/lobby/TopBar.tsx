import { Coins, Gem, Mail, Settings as SettingsIcon, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import { NEWS_ENTRIES } from '../../data/news'
import { useTranslation } from '../../i18n/useTranslation'
import { characterLevelOf, useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import type { PanelId } from '../../types/screen'
import { formatDuration } from '../shared/formatDuration'
import { UnitPortrait } from '../shared/UnitPortrait'
import { useNow } from '../shared/useNow'
import { getRankProgress } from './rankProgress'

/** Cifra compacta a la vista y texto completo para lector de pantalla. */
function Resource({ icon, short, label, children }: { icon: ReactNode; short: string; label: string; children?: ReactNode }) {
  return (
    <span className="lobby-resource" title={label}>
      {icon}
      <span aria-hidden="true">{short}</span>
      <span className="sr-only">{label}</span>
      {children}
    </span>
  )
}

/** specs/029 (US4). Cuenta atrás hasta la próxima unidad de energía; solo lee el store. */
function EnergyRegenTimer() {
  const missionEnergy = useMetaStore((state) => state.missionEnergy)
  const now = useNow()

  if (missionEnergy.current >= missionEnergy.max || missionEnergy.regenPerSecond <= 0) return null

  const elapsedSeconds = Math.max(0, (now - missionEnergy.lastUpdatedAt) / 1000)
  const liveCurrent = Math.min(missionEnergy.max, missionEnergy.current + elapsedSeconds * missionEnergy.regenPerSecond)
  if (liveCurrent >= missionEnergy.max) return null

  const secondsUntilNext = (Math.floor(liveCurrent) + 1 - liveCurrent) / missionEnergy.regenPerSecond
  return (
    <span className="lobby-resource__timer" data-testid="energy-regen-timer">
      ↻ {formatDuration(secondsUntilNext)}
    </span>
  )
}

export function NewsButton({ onOpen }: { onOpen: () => void }) {
  const { t } = useTranslation()
  const readNewsIds = useMetaStore((state) => state.readNewsIds)
  const hasUnread = NEWS_ENTRIES.some((entry) => !readNewsIds.includes(entry.id))
  return (
    <button className="lobby-icon-button" onClick={onOpen} title={t('panel.news')} aria-label={t('panel.news')}>
      <Mail size={20} aria-hidden="true" />
      {hasUnread && <span className="hub-dock__badge">!</span>}
    </button>
  )
}

export function SettingsButton({ onOpen }: { onOpen: () => void }) {
  const { t } = useTranslation()
  return (
    <button className="lobby-icon-button" onClick={onOpen} aria-label={t('menu.settings')} title={t('menu.settings')}>
      <SettingsIcon size={20} aria-hidden="true" />
    </button>
  )
}

export function TopBar({ avatarCatId, onOpen }: { avatarCatId: string | undefined; onOpen: (id: PanelId) => void }) {
  const { brand, text } = useBrand()
  const { t } = useTranslation()
  const ownedCats = useMetaStore((state) => state.ownedCats)
  const currency = useMetaStore((state) => state.currency)
  const npCurrency = useMetaStore((state) => state.npCurrency)
  const missionEnergy = useMetaStore((state) => state.missionEnergy)
  const rank = characterLevelOf(ownedCats)
  const progress = getRankProgress(rank)
  const energy = `${Math.floor(missionEnergy.current)}/${missionEnergy.max}`

  return (
    <header className="lobby-top">
      <button className="lobby-glass lobby-profile" onClick={() => onOpen('PlayerProfile')} aria-label={t('panel.profile')} aria-describedby="lobby-rank">
        <span className="lobby-profile__avatar">{avatarCatId && <UnitPortrait catId={avatarCatId} />}</span>
        <span className="lobby-profile__info" id="lobby-rank">
          <b>{t('rank.label')} {rank}</b>
          <span className="lobby-profile__next">{progress.next === null ? t('lobby.rankComplete') : `${rank}/${progress.next}`}</span>
          <span className="lobby-bar" aria-hidden="true">
            <i style={{ width: `${Math.round(progress.fraction * 100)}%` }} />
          </span>
        </span>
      </button>

      <div className="lobby-glass lobby-resources">
        <Resource icon={<Zap size={16} aria-hidden="true" color="var(--ui-accent-info)" />} short={energy} label={`${t('lobby.missionEnergy')}: ${energy}`}>
          <EnergyRegenTimer />
        </Resource>
        <Resource icon={<Coins size={16} aria-hidden="true" color="var(--ui-accent-gold)" />} short={currency.toLocaleString('es')} label={`${text(brand.currencies.coin)}: ${currency}`} />
        <Resource icon={<Gem size={16} aria-hidden="true" color="var(--ui-accent-special)" />} short={npCurrency.toLocaleString('es')} label={`${text(brand.currencies.np)}: ${npCurrency}`} />
      </div>
      <div className="lobby-glass lobby-tools">
        <NewsButton onOpen={() => onOpen('News')} />
        <SettingsButton onOpen={() => onOpen('Settings')} />
      </div>
    </header>
  )
}
