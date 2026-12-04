import { tn } from '../i18n/content'
import { useEffect, useState } from 'react'
import { NEWS_ENTRIES } from '../data/news'
import { useTranslation } from '../i18n/useTranslation'
import { useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import type { PanelId } from '../types/screen'
import { UiIcon, type UiIconName } from './lobby/UiIcon'
import './shared/sheets.css'
import './shared/panels.css'

/** Ilustración y destino de cada noticia; las demás usan el periódico. */
const LOOK: Record<string, { icon: UiIconName; tile: string; panel?: PanelId }> = {
  'news-cat-combos': { icon: 'prep', tile: 'sky', panel: 'Equip' },
  'news-gacha': { icon: 'capsule', tile: 'lilac', panel: 'Gacha' },
  'news-mapa-etapas': { icon: 'flag', tile: 'straw' },
  // specs/058
  'news-celular': { icon: 'key', tile: 'sky', panel: 'Settings' },
  'news-torres': { icon: 'cannon', tile: 'peach' },
  'news-sonido': { icon: 'bell', tile: 'straw', panel: 'Settings' },
  'news-idiomas': { icon: 'book', tile: 'water', panel: 'Settings' },
  'news-progresion': { icon: 'up', tile: 'sky', panel: 'Upgrade' },
  'news-personajes': { icon: 'photo', tile: 'peach', panel: 'Library' },
  'news-galeria': { icon: 'heroes', tile: 'lilac', panel: 'Library' },
  'news-lobby': { icon: 'crown', tile: 'straw', panel: 'LobbySettings' },
  'news-batalla-viva': { icon: 'swords', tile: 'water' },
}
const SORTED = [...NEWS_ENTRIES].sort((a, b) => (a.date < b.date ? 1 : -1))

/** specs/026-navegacion-hub-mockup (FR-008/FR-009), rehecha en specs/053. La más reciente va destacada; todas quedan
 * leídas al montar, pero la marca de novedad se mantiene mientras el panel está abierto. */
export function NewsPanel({ onOpen }: { onOpen?: (id: PanelId) => void }) {
  const { t, locale } = useTranslation()
  const { fill } = useBrand()
  const markNewsRead = useMetaStore((state) => state.markNewsRead)
  const [unread] = useState(() => {
    const read = useMetaStore.getState().readNewsIds
    return new Set(SORTED.filter(({ id }) => !read.includes(id)).map(({ id }) => id))
  })

  useEffect(() => {
    for (const { id } of SORTED) void markNewsRead(id)
  }, [markNewsRead])

  return (
    <div className="sheet">
      <h1>{t('panel.news')}</h1>
      <div className="sheet__body">
        <ul className="news">
          {SORTED.map((entry, index) => {
            const look = LOOK[entry.id] ?? { icon: 'news' as const, tile: 'peach' }
            const panel = look.panel
            return (
              <li key={entry.id} className={`news__entry${index === 0 ? ' news__entry--lead' : ''}`}>
                <span className={`tile tile--${look.tile}`}>
                  <UiIcon name={look.icon} size={index === 0 ? 112 : 64} />
                </span>
                <div>
                  <p className="inline sheet__dim">
                    <time dateTime={entry.date}>{new Date(`${entry.date}T00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}</time>
                    {unread.has(entry.id) && <em className="news__new">{t('news.new')}</em>}
                  </p>
                  <h2>{tn(fill(entry.title))}</h2>
                  <p>{tn(fill(entry.body))}</p>
                  {onOpen && panel && (
                    <button className="btn" onClick={() => onOpen(panel)} aria-label={`${t('news.open')}: ${tn(fill(entry.title))}`}>
                      {t('news.open')}
                    </button>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
