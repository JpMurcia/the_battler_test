import { tn } from '../../i18n/content'
import { Check } from 'lucide-react'
import type { LobbyPreferences } from '../../db'
import { BACKDROPS } from '../../game/lobby/backdrops'
import { useTranslation } from '../../i18n/useTranslation'
import { ThemedBackdrop } from '../shared/ThemedBackdrop'
import { UnitPortrait } from '../shared/UnitPortrait'
import { catOf, rarityStyle } from '../shared/UnitSlots'
import { UiIcon } from './UiIcon'
import type { ResolvedLobby } from './lobbyPreferences'
import '../heroes/heroes.css'
import '../shared/sheets.css'
import '../shared/panels.css'

interface LobbySettingsPanelProps {
  lobby: ResolvedLobby
  ownedCatIds: string[]
  onChange: (change: LobbyPreferences) => void
}

/** Modo, héroe y fondo del escenario. Cada elección se guarda al momento (FR-007). */
export function LobbySettingsPanel({ lobby, ownedCatIds, onChange }: LobbySettingsPanelProps) {
  const { t } = useTranslation()
  return (
    <div className="sheet">
      <h1>{t('lobby.customize')}</h1>
      <div className="sheet__body">
        <fieldset className="box">
          <legend>{t('lobby.mode')}</legend>
          <div className="choices">
            {(['hero', 'diorama'] as const).map((mode) => (
              <label key={mode} className="choice">
                <input type="radio" name="lobby-mode" checked={lobby.mode === mode} onChange={() => onChange({ mode })} />
                <UiIcon name={mode === 'hero' ? 'heroes' : 'flag'} size={44} />
                <b>{t(mode === 'hero' ? 'lobby.mode.hero' : 'lobby.mode.diorama')}</b>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="box">
          <legend>{t('lobby.backdrop')}</legend>
          <div className="choices">
            {BACKDROPS.map(({ id, nameKey }) => (
              <label key={id} className="choice">
                <input type="radio" name="lobby-backdrop" checked={lobby.backdropId === id} onChange={() => onChange({ backdropId: id })} />
                <span className="choice__scene">
                  <ThemedBackdrop id={id} />
                </span>
                <b>{t(nameKey)}</b>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="box">
          <legend>{t('lobby.hero')}</legend>
          <div className="picks">
            {ownedCatIds.map((catId) => (
              <label key={catId} className="hero-card pick" style={rarityStyle(catId)}>
                <input className="sr-only" type="radio" name="lobby-hero" checked={lobby.heroCatId === catId} onChange={() => onChange({ heroCatId: catId, mode: 'hero' })} />
                <span className="hero-card__art">
                  <UnitPortrait catId={catId} role="ally" />
                </span>
                <span className="hero-card__plate">
                  <strong>{tn(catOf(catId)?.name) ?? catId}</strong>
                </span>
                <Check className="pick__check" size={20} aria-hidden="true" />
              </label>
            ))}
          </div>
          {ownedCatIds.length === 0 && <p>{t('lobby.noHeroes')}</p>}
        </fieldset>
      </div>
    </div>
  )
}
