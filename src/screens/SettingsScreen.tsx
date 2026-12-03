import { ArrowLeft, Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from '../i18n/useTranslation'
import type { Locale } from '../i18n/translations'
import { resolveTheme, THEMES } from '../theme/presets'
import { useTheme } from '../theme/useTheme'
import { useMetaStore } from '../state/useMetaStore'
import type { Screen } from '../types/screen'

interface SettingsScreenProps {
  onNavigate: (screen: Screen) => void
}

const LOCALES: { value: Locale; label: string }[] = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
  { value: 'zh', label: '中文' },
  { value: 'fr', label: 'Français' },
]

export function SettingsScreen({ onNavigate }: SettingsScreenProps) {
  const { t } = useTranslation()
  const settings = useMetaStore((state) => state.settings)
  const updateSettings = useMetaStore((state) => state.updateSettings)
  const [draft, setDraft] = useState(settings)

  const { preview } = useTheme()

  // Salir sin aplicar (Volver, cerrar o Escape desmontan la pantalla) descarta la previsualización.
  useEffect(() => () => preview(null), [preview])

  const handleApply = () => {
    updateSettings(draft)
    onNavigate('MainMenu')
  }

  const handleBack = () => {
    onNavigate('MainMenu')
  }

  return (
    <main className="screen">
      <h1>{t('settings.heading')}</h1>

      <div className="glass-panel screen-scroll" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--bc-space-8)' }}>
        <fieldset className="theme-picker">
          <legend>{t('settings.theme')}</legend>
          {THEMES.map(({ id, name, tokens }) => (
            <label key={id} className="theme-option">
              <span className="theme-option__swatches" aria-hidden="true">
                {[tokens.bgCanvas, tokens.surfaceElevated, tokens.borderAccent, tokens.accentInfo].map((color) => (
                  <i key={color} style={{ background: color }} />
                ))}
              </span>
              <span className="theme-option__name">
                <input
                  type="radio"
                  name="theme"
                  checked={resolveTheme(draft.themeId).id === id}
                  onChange={() => {
                    setDraft({ ...draft, themeId: id })
                    preview(id)
                  }}
                />
                {name}
              </span>
            </label>
          ))}
        </fieldset>

        <div className="field">
          <label htmlFor="musicVolume">{t('settings.musicVolume')}</label>
          <input
            id="musicVolume"
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={draft.musicVolume}
            onChange={(e) => setDraft({ ...draft, musicVolume: Number(e.target.value) })}
          />
        </div>

        <div className="field">
          <label htmlFor="sfxVolume">{t('settings.sfxVolume')}</label>
          <input
            id="sfxVolume"
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={draft.sfxVolume}
            onChange={(e) => setDraft({ ...draft, sfxVolume: Number(e.target.value) })}
          />
        </div>

        <div className="field">
          <label htmlFor="language">{t('settings.language')}</label>
          <select
            id="language"
            value={draft.language}
            onChange={(e) => setDraft({ ...draft, language: e.target.value })}
          >
            {LOCALES.map((locale) => (
              <option key={locale.value} value={locale.value}>
                {locale.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 'var(--bc-space-5)' }}>
        <button className="btn btn-primary" onClick={handleApply}>
          <Check size={16} aria-hidden="true" />
          {t('settings.apply')}
        </button>
        <button className="btn btn-ghost" onClick={handleBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          {t('settings.back')}
        </button>
      </div>
    </main>
  )
}
