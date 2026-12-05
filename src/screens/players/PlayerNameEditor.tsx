import { Check, Pencil, X } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { currentPlayer, isValidName, NAME_MAX, updatePlayer } from '../../players/playerRegistry'
import { usePlayers } from '../../players/usePlayers'
import './players.css'

/** specs/065 (US4). Nombre del jugador en el Perfil, con «Cambiar nombre». Sin jugador (pruebas antiguas) no se muestra. */
export function PlayerNameEditor() {
  const { t } = useTranslation()
  const inputId = useId()
  const [registry, refresh] = usePlayers()
  const player = currentPlayer(registry)
  const [draft, setDraft] = useState<string | null>(null)
  if (!player) return null

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (draft !== null && updatePlayer(player.id, { name: draft })) {
      refresh()
      setDraft(null)
    }
  }

  if (draft === null)
    return (
      <p className="player-name">
        <b>{player.name}</b>
        <button type="button" className="btn btn-icon" aria-label={t('player.rename')} onClick={() => setDraft(player.name)}>
          <Pencil size={14} aria-hidden="true" />
        </button>
      </p>
    )

  return (
    <form className="player-name" onSubmit={save}>
      <label htmlFor={inputId} className="sr-only">
        {t('player.name')}
      </label>
      <input id={inputId} className="player-input" value={draft} maxLength={NAME_MAX} onChange={(event) => setDraft(event.target.value)} autoFocus />
      <button type="submit" className="btn btn-icon" aria-label={t('player.renameSave')} disabled={!isValidName(draft)}>
        <Check size={16} aria-hidden="true" />
      </button>
      <button type="button" className="btn btn-icon" aria-label={t('player.renameCancel')} onClick={() => setDraft(null)}>
        <X size={16} aria-hidden="true" />
      </button>
    </form>
  )
}
