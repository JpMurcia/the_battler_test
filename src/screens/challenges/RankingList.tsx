import { readRanking, type Board } from '../../players/rankings'
import { useTranslation } from '../../i18n/useTranslation'
import { UnitPortrait } from '../shared/UnitPortrait'

/** specs/070. Ranking entre los jugadores de este dispositivo. */
export function RankingList({ board, weekKey, format = String }: { board: Board; weekKey?: string; format?: (score: number) => string }) {
  const { t } = useTranslation()
  const rows = readRanking(board, weekKey)
  return (
    <section className="mode-tab">
      <h3 className="mode-tab__title">{t('mode.ranking')}</h3>
      {rows.length === 0 ? (
        <p className="mode-card__hint">{t('mode.ranking.empty')}</p>
      ) : (
        <ol className="mode-ranking">
          {rows.map((row) => (
            <li key={row.playerId} className={row.isMe ? 'mode-ranking__me' : undefined}>
              <span className="mode-ranking__avatar">
                <UnitPortrait catId={row.avatarCatId} role="ally" />
              </span>
              {row.name}
              <b>{format(row.score)}</b>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
