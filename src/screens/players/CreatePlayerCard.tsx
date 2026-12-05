import { Play, Smartphone } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { AVATAR_CAT_IDS, createPlayer, isValidName, NAME_MAX, type CreateResult } from '../../players/playerRegistry'
import { characterLevelOf, useMetaStore } from '../../state/useMetaStore'
import { UnitPortrait } from '../shared/UnitPortrait'
import './players.css'

interface CreatePlayerCardProps {
  /** `true`: ya hay una partida en este dispositivo y pasa a ser de este jugador (FR-001). */
  hasSave: boolean
  onCreated: (result: Extract<CreateResult, { ok: true }>) => void
}

/** specs/065 (US1). Nombre y avatar del jugador; contenido de un `PanelOverlay`. */
export function CreatePlayerCard({ hasSave, onCreated }: CreatePlayerCardProps) {
  const { t } = useTranslation()
  const inputId = useId()
  const rank = useMetaStore((state) => characterLevelOf(state.ownedCats))
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState<string>(AVATAR_CAT_IDS[0])
  const [full, setFull] = useState(false)
  const valid = isValidName(name)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!valid) return
    const result = createPlayer(name, avatar, rank)
    if (result.ok) onCreated(result)
    else setFull(result.reason === 'full')
  }

  return (
    <form className="sheet player-card" onSubmit={submit}>
      <h1>{t('player.create.title')}</h1>
      <p className="player-card__sub">{hasSave ? t('player.create.saveHint') : t('player.create.hint')}</p>
      <div className="player-field">
        <label htmlFor={inputId}>{t('player.name')}</label>
        <input id={inputId} className="player-input" value={name} maxLength={NAME_MAX} autoComplete="nickname" placeholder={t('player.namePlaceholder')} onChange={(event) => setName(event.target.value)} />
        <small>{t('player.nameRule')}</small>
      </div>
      <fieldset className="player-field">
        <legend>{t('player.avatar')}</legend>
        <div className="player-avatars">
          {AVATAR_CAT_IDS.map((catId) => (
            <button key={catId} type="button" className="player-avatar" aria-pressed={avatar === catId} aria-label={`${t('player.avatar')} ${AVATAR_CAT_IDS.indexOf(catId) + 1}`} onClick={() => setAvatar(catId)}>
              <UnitPortrait catId={catId} />
            </button>
          ))}
        </div>
      </fieldset>
      {full && (
        <p role="alert" className="player-card__error">
          {t('player.full')}
        </p>
      )}
      <div className="player-card__foot">
        <span className="player-local">
          <Smartphone size={14} aria-hidden="true" /> {t('player.local')}
        </span>
        <button type="submit" className="lobby-cta player-cta" disabled={!valid}>
          <Play size={18} aria-hidden="true" /> {t('player.start')}
        </button>
      </div>
    </form>
  )
}
