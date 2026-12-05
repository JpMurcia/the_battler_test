import { ArrowLeftRight } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import type { PlayerEntry } from '../../players/playerRegistry'
import { UnitPortrait } from '../shared/UnitPortrait'
import './players.css'

/** specs/065 (US2). Jugador actual en la portada, con «Cambiar». */
export function PlayerBadge({ player, rank, onSwitch }: { player: PlayerEntry; rank: number; onSwitch: () => void }) {
  const { t } = useTranslation()
  return (
    <div className="lobby-glass player-badge">
      <span className="player-avatar player-avatar--small">
        <UnitPortrait catId={player.avatarCatId} />
      </span>
      <span className="player-row__text">
        <b>{player.name}</b>
        <small>
          {t('rank.label')} {rank}
        </small>
      </span>
      <button type="button" className="btn player-badge__switch" onClick={onSwitch} aria-label={t('player.switch')}>
        <ArrowLeftRight size={16} aria-hidden="true" /> <span>{t('player.switchShort')}</span>
      </button>
    </div>
  )
}
