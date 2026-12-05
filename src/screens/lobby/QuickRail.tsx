import { tn } from '../../i18n/content'
import { useEffect, useState, useRef } from 'react'
import { getActiveWindow } from '../../data/calendar'
import { ENERGY_SALES, getActiveEnergySale } from '../../data/energySale'
import { EVENT_BANNERS, isEventActive } from '../../data/events'
import { GACHA_BANNERS } from '../../data/gacha'
import { GAMATOTO_EXPEDITION_OPTIONS, getExpeditionRemainingMs } from '../../data/gamatoto'
import { TREASURE_FESTIVALS, getActiveTreasureFestival, getFestivalTimeRemainingMs } from '../../data/treasureFestival'
import { prefersReducedMotion } from '../../game/motionPreference'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import type { PanelId } from '../../types/screen'
import { featuredOf } from '../capsule/capsuleModel'
import { UnitPortrait } from '../shared/UnitPortrait'
import { formatDuration } from '../shared/formatDuration'
import { useNow } from '../shared/useNow'
import { UiIcon } from './UiIcon'
import { useScrollCue } from '../shared/useScrollCue'
import { pendingRewards } from '../../state/rewardActions'
import '../shared/scroll-cue.css'

const PROMO_ROTATION_MS = 6000
const EXPEDITION_PANEL: PanelId = 'Gamatoto'

interface QuickRailProps {
  onOpen: (id: PanelId) => void
  /** specs/066: abre «Retos». */
  onChallenges?: () => void
}

function EventButtons({ onOpen }: QuickRailProps) {
  const now = useNow()
  const festival = getActiveTreasureFestival(TREASURE_FESTIVALS, now)
  const events = EVENT_BANNERS.filter((banner) => isEventActive(banner, now)).map((banner) => {
    const slot = getActiveWindow(banner, now)
    return { id: banner.id, name: tn(banner.name), remainingMs: slot ? slot.endMs - now : 0 }
  })
  if (festival) events.push({ id: festival.id, name: tn(festival.name), remainingMs: getFestivalTimeRemainingMs(festival, now) })
  const sale = getActiveEnergySale(ENERGY_SALES, now)
  if (sale) events.push({ id: sale.id, name: tn(sale.name), remainingMs: (getActiveWindow(sale, now)?.endMs ?? now) - now })

  return events.map((event) => (
    <button key={event.id} className="lobby-glass lobby-rail__button" onClick={() => onOpen('Event')}>
      <UiIcon name="festival" />
      <span className="lobby-rail__text">
        {event.name}
        <small>{formatDuration(event.remainingMs / 1000)}</small>
      </span>
    </button>
  ))
}

function ExpeditionButton({ onOpen }: QuickRailProps) {
  const { brand, text } = useBrand()
  const { t } = useTranslation()
  const expedition = useMetaStore((state) => state.gamatotoExpedition)
  const now = useNow()
  const option = expedition && GAMATOTO_EXPEDITION_OPTIONS.find((candidate) => candidate.id === expedition.optionId)
  const remainingMs = expedition && option ? getExpeditionRemainingMs(expedition, option, now) : null
  const name = text(brand.sections.expedition)

  return (
    <button className="lobby-glass lobby-rail__button" onClick={() => onOpen(EXPEDITION_PANEL)} title={name}>
      <UiIcon name="expedition" />
      <span className="lobby-rail__text">
        {name}
        {remainingMs !== null && <small>{remainingMs > 0 ? formatDuration(remainingMs / 1000) : t('lobby.ready')}</small>}
      </span>
      {remainingMs === 0 && <span className="hub-dock__badge">!</span>}
    </button>
  )
}

function PromoButton({ onOpen }: QuickRailProps) {
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (held) return
    const id = setInterval(() => {
      if (!prefersReducedMotion()) setIndex((value) => (value + 1) % GACHA_BANNERS.length)
    }, PROMO_ROTATION_MS)
    return () => clearInterval(id)
  }, [held])

  return (
    <button
      className="lobby-glass lobby-rail__button lobby-rail__button--promo"
      onClick={() => onOpen('Gacha')}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
    >
      <UiIcon name="capsule" />
      <span className="lobby-rail__text">{tn(GACHA_BANNERS[index].name)}</span>
      <span className="lobby-rail__promo">
        <UnitPortrait catId={featuredOf(GACHA_BANNERS[index])[0].catId} role="ally" />
      </span>
    </button>
  )
}

/** specs/069: premios por cobrar (día y logros). */
function ChallengesBadge() {
  const now = useNow(60_000)
  const count = useMetaStore((state) => pendingRewards(state, now))
  return count > 0 ? <span className="hub-dock__badge">{count}</span> : null
}

export function QuickRail({ onOpen, onChallenges }: QuickRailProps) {
  const { t } = useTranslation()
  const cueRef = useRef<HTMLElement>(null)
  useScrollCue(cueRef)
  return (
    <nav ref={cueRef} className="lobby-rail" aria-label={t('lobby.quickAccess')}>
      <button className="lobby-glass lobby-rail__button" onClick={() => onOpen('Shop')}>
        <UiIcon name="shop" />
        <span className="lobby-rail__text">{t('panel.shop')}</span>
      </button>
      {onChallenges && (
        <button className="lobby-glass lobby-rail__button" onClick={onChallenges}>
          <UiIcon name="swords" />
          <span className="lobby-rail__text">{t('mode.title')}</span>
          <ChallengesBadge />
        </button>
      )}
      <EventButtons onOpen={onOpen} />
      <ExpeditionButton onOpen={onOpen} />
      <PromoButton onOpen={onOpen} />
    </nav>
  )
}
