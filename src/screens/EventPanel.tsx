import { tn } from '../i18n/content'
import { EVENT_BANNERS, isEventActive } from '../data/events'
import { getActiveTreasureFestival, getFestivalTimeRemainingMs, TREASURE_FESTIVALS } from '../data/treasureFestival'
import { useTranslation } from '../i18n/useTranslation'
import { UiIcon } from './lobby/UiIcon'
import { formatDuration } from './shared/formatDuration'
import { useNow } from './shared/useNow'
import './shared/sheets.css'
import './shared/panels.css'

/** specs/053: qué da cada evento activo y cuánto le queda, antes de ir al mapa. */
export function EventPanel({ onMap }: { onMap: () => void }) {
  const { t } = useTranslation()
  const now = useNow()
  const festival = getActiveTreasureFestival(TREASURE_FESTIVALS, now)
  const events = EVENT_BANNERS.filter((banner) => isEventActive(banner, now)).map((banner) => {
    const slot = banner.timeWindows.find(({ startMs, endMs }) => now >= startMs && now < endMs)
    return { id: banner.id, name: tn(banner.name), body: t('event.stage'), remainingMs: slot ? slot.endMs - now : 0, icon: 'swords' as const }
  })
  const all = [
    ...(festival ? [{ id: festival.id, name: tn(festival.name), body: `${t('event.x')} ${festival.currencyMultiplier}.`, remainingMs: getFestivalTimeRemainingMs(festival, now), icon: 'festival' as const }] : []),
    ...events,
  ]

  return (
    <div className="sheet">
      <h1>{t('event.title')}</h1>
      <div className="sheet__body">
        {all.map((event) => (
          <section key={event.id} className="ribbon">
            <UiIcon name={event.icon} size={96} />
            <div>
              <h2>{event.name}</h2>
              <p>{event.body}</p>
              <p>
                <UiIcon name="hour" size={18} /> {t('event.left')} {formatDuration(event.remainingMs / 1000)}
              </p>
            </div>
          </section>
        ))}
        {all.length === 0 && (
          <div className="sheet__empty">
            <UiIcon name="festival" size={96} />
            <p>{t('event.none')}</p>
          </div>
        )}
        <button className="btn btn-primary" onClick={onMap}>
          {t('event.map')}
        </button>
      </div>
    </div>
  )
}
