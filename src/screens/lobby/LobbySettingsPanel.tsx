import { CATS } from '../../data/cats'
import type { LobbyPreferences } from '../../db'
import { BACKDROPS } from '../../game/lobby/backdrops'
import { useTranslation } from '../../i18n/useTranslation'
import { UnitPortrait } from '../shared/UnitPortrait'
import type { ResolvedLobby } from './lobbyPreferences'

interface LobbySettingsPanelProps {
  lobby: ResolvedLobby
  ownedCatIds: string[]
  onChange: (change: LobbyPreferences) => void
}

/** Modo, héroe y fondo del escenario. Cada elección se guarda al momento (FR-007). */
export function LobbySettingsPanel({ lobby, ownedCatIds, onChange }: LobbySettingsPanelProps) {
  const { t } = useTranslation()
  return (
    <div className="lobby-panel">
      <h2>{t('lobby.customize')}</h2>
      <fieldset className="lobby-choices">
        <legend>{t('lobby.mode')}</legend>
        {(['hero', 'diorama'] as const).map((mode) => (
          <label key={mode} className="lobby-choice">
            <input type="radio" name="lobby-mode" checked={lobby.mode === mode} onChange={() => onChange({ mode })} />
            {t(mode === 'hero' ? 'lobby.mode.hero' : 'lobby.mode.diorama')}
          </label>
        ))}
      </fieldset>
      <fieldset className="lobby-choices">
        <legend>{t('lobby.backdrop')}</legend>
        {BACKDROPS.map(({ id, nameKey }) => (
          <label key={id} className="lobby-choice">
            <input type="radio" name="lobby-backdrop" checked={lobby.backdropId === id} onChange={() => onChange({ backdropId: id })} />
            {t(nameKey)}
          </label>
        ))}
      </fieldset>
      <fieldset className="lobby-choices">
        <legend>{t('lobby.hero')}</legend>
        {ownedCatIds.map((catId) => (
          <label key={catId} className="lobby-choice lobby-choice--unit">
            <input type="radio" name="lobby-hero" checked={lobby.heroCatId === catId} onChange={() => onChange({ heroCatId: catId, mode: 'hero' })} />
            <UnitPortrait catId={catId} />
            <span>{CATS.find((cat) => cat.id === catId)?.name ?? catId}</span>
          </label>
        ))}
        {ownedCatIds.length === 0 && <p>{t('lobby.noHeroes')}</p>}
      </fieldset>
    </div>
  )
}
