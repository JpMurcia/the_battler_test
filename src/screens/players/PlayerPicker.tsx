import { Plus, Smartphone } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import { MAX_PLAYERS, type PlayerRegistry } from '../../players/playerRegistry'
import { UnitPortrait } from '../shared/UnitPortrait'
import './players.css'

interface PlayerPickerProps {
  registry: PlayerRegistry
  onPick: (id: string) => void
  onNew: () => void
  onClose: () => void
}

/** specs/065 (US2). «¿Quién juega?»: los jugadores de este dispositivo, cada uno con su partida. */
export function PlayerPicker({ registry, onPick, onNew, onClose }: PlayerPickerProps) {
  const { t } = useTranslation()
  return (
    <div className="sheet player-card">
      <h1>{t('player.pick.title')}</h1>
      <p className="player-card__sub">{t('player.pick.hint')}</p>
      <ul className="player-list">
        {registry.players.map((player) => {
          const current = player.id === registry.currentId
          return (
            <li key={player.id}>
              <button type="button" className={`player-row${current ? ' player-row--current' : ''}`} aria-current={current || undefined} onClick={() => (current ? onClose() : onPick(player.id))}>
                <span className="player-avatar player-avatar--small">
                  <UnitPortrait catId={player.avatarCatId} />
                </span>
                <span className="player-row__text">
                  <b>{player.name}</b>
                  <small>
                    {t('rank.label')} {player.rank}
                  </small>
                </span>
                {current && <span className="player-row__tag">{t('player.now')}</span>}
              </button>
            </li>
          )
        })}
        {registry.players.length < MAX_PLAYERS && (
          <li>
            <button type="button" className="player-row player-row--add" onClick={onNew}>
              <Plus size={18} aria-hidden="true" /> {t('player.new')}
            </button>
          </li>
        )}
      </ul>
      <div className="player-card__foot">
        <span className="player-local">
          <Smartphone size={14} aria-hidden="true" /> {t('player.local')}
        </span>
        <button type="button" className="btn" onClick={onClose}>
          {t('player.close')}
        </button>
      </div>
    </div>
  )
}
