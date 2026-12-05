import { tn } from '../i18n/content'
import { getActiveWindow, getNextWindow } from '../data/calendar'
import { ENERGY_SALES, getActiveEnergySale } from '../data/energySale'
import { EVENT_BANNERS, isEventActive } from '../data/events'
import { getActiveTreasureFestival, getFestivalTimeRemainingMs, TREASURE_FESTIVALS } from '../data/treasureFestival'
import { useTranslation } from '../i18n/useTranslation'
import { UiIcon } from './lobby/UiIcon'
import { formatDuration } from './shared/formatDuration'
import { useNow } from './shared/useNow'
import './shared/sheets.css'
import './shared/panels.css'
import './EventPanel.css'

/** specs/053: qué da cada evento activo y cuánto le queda, antes de ir al mapa. */
export function EventPanel({ onMap }: { onMap: () => void }) {
  const { t } = useTranslation()
  const now = useNow()
  const festival = getActiveTreasureFestival(TREASURE_FESTIVALS, now)
  const sale = getActiveEnergySale(ENERGY_SALES, now)
  const events = EVENT_BANNERS.filter((banner) => isEventActive(banner, now)).map((banner) => {
    const slot = getActiveWindow(banner, now)
    return { id: banner.id, name: tn(banner.name), body: t('event.stage'), remainingMs: slot ? slot.endMs - now : 0, icon: 'swords' as const }
  })
  const all = [
    ...(festival ? [{ id: festival.id, name: tn(festival.name), body: `${t('event.x')} ${festival.currencyMultiplier}.`, remainingMs: getFestivalTimeRemainingMs(festival, now), icon: 'festival' as const }] : []),
    ...(sale ? [{ id: sale.id, name: tn(sale.name), body: t('event.energy'), remainingMs: (getActiveWindow(sale, now)?.endMs ?? now) - now, icon: 'hour' as const }] : []),
    ...events,
  ]
  // specs/061 (US2): cada evento o festival que no está activo, con lo que falta para que empiece.
  const activeIds = new Set(all.map((event) => event.id))
  const upcoming = [...TREASURE_FESTIVALS, ...ENERGY_SALES, ...EVENT_BANNERS]
    .filter((entry) => !activeIds.has(entry.id) && !getActiveWindow(entry, now))
    .flatMap((entry) => {
      const next = getNextWindow(entry, now)
      return next ? [{ id: entry.id, name: tn(entry.name), startsInMs: next.startMs - now }] : []
    })
    .sort((a, b) => a.startsInMs - b.startsInMs)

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
        {upcoming.length > 0 && (
          <section className="event-soon" aria-labelledby="event-soon-title">
            <h2 id="event-soon-title">{t('event.soon')}</h2>
            <ul>
              {upcoming.map((event) => (
                <li key={event.id}>
                  <span>{event.name}</span>
                  <span>
                    {t('event.starts')} {formatDuration(event.startsInMs / 1000)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <button className="btn btn-primary" onClick={onMap}>
          {t('event.map')}
        </button>
      </div>
    </div>
  )
}
