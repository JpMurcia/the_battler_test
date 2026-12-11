import { Check, Languages, Music, RotateCcw, Smartphone, Sparkles, Type, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { audio } from '../audio/audioEngine'
import { applyComfort } from '../comfort/applyComfort'
import { resolveComfort, TEXT_SCALES } from '../comfort/comfort'
import { systemPrefersReducedMotion } from '../game/motionPreference'
import { hapticsAvailable } from '../native/haptics'
import { toast } from '../ui/toast/toast'
import { useTranslation } from '../i18n/useTranslation'
import type { Locale } from '../i18n/translations'
import { InstallSection } from '../pwa/InstallSection'
import { BackupSection } from '../save/BackupSection'
import { RedeemCodeSection } from './players/RedeemCodeSection'
import { RESTARTED_TUTORIAL } from '../tutorial/firstSteps'
import { resolveTheme, THEMES } from '../theme/presets'
import { useTheme } from '../theme/useTheme'
import { useMetaStore } from '../state/useMetaStore'
import type { Screen } from '../types/screen'
import './shared/sheets.css'
import './shared/panels.css'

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
  // specs/055 (FR-003): el volumen se oye mientras se ajusta; sin aplicar, vuelve al guardado.
  useEffect(() => () => audio.previewVolumes(null), [])
  // specs/082: el tamaño de texto y el movimiento se ven al elegirlos; sin aplicar, vuelven a lo guardado.
  useEffect(() => () => applyComfort(useMetaStore.getState().settings), [])
  const comfort = resolveComfort(draft)
  const systemReduced = systemPrefersReducedMotion()
  const changeComfort = (partial: Partial<typeof comfort>) => {
    const next = { ...draft, ...partial }
    setDraft(next)
    applyComfort(next)
  }
  const changeVolume = (key: 'musicVolume' | 'sfxVolume', value: number) => {
    const next = { ...draft, [key]: value }
    setDraft(next)
    audio.previewVolumes({ music: next.musicVolume, sfx: next.sfxVolume })
    if (key === 'sfxVolume') audio.play('tap')
  }

  const handleApply = () => {
    updateSettings(draft)
    toast.show({ kind: 'success', text: t('toast.saved') })
    onNavigate('MainMenu')
  }

  const handleBack = () => {
    onNavigate('MainMenu')
  }

  // specs/058 (US3): se guarda ya y también en la `draft`, para que «Aplicar» no lo deshaga.
  const [guideRestarted, setGuideRestarted] = useState(false)
  const restartGuide = () => {
    updateSettings({ tutorial: RESTARTED_TUTORIAL })
    setDraft((current) => ({ ...current, tutorial: RESTARTED_TUTORIAL }))
    setGuideRestarted(true)
  }

  return (
    <div className="sheet">
      <h1>{t('settings.heading')}</h1>
      <div className="sheet__body">
        <fieldset className="box theme-picker">
          <legend>{t('settings.theme')}</legend>
          {THEMES.map(({ id, name, tokens }) => (
            <label key={id} className="theme-option">
              <span className="theme-option__preview" aria-hidden="true" style={{ background: tokens.bgCanvas }}>
                {[tokens.surfaceElevated, tokens.borderAccent, tokens.accentInfo].map((color) => (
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
        <fieldset className="box setting-group">
          <legend>{t('settings.sound')}</legend>
          {(['musicVolume', 'sfxVolume'] as const).map((key) => (
            <div key={key} className="setting">
              {key === 'musicVolume' ? <Music size={22} aria-hidden="true" /> : <Volume2 size={22} aria-hidden="true" />}
              <label htmlFor={key}>{t(`settings.${key}`)}</label>
              <input id={key} type="range" min={0} max={1} step={0.1} value={draft[key]} onChange={(e) => changeVolume(key, Number(e.target.value))} />
              <output htmlFor={key}>{Math.round(draft[key] * 100)} %</output>
            </div>
          ))}
        </fieldset>
        <fieldset className="box setting-group comfort-settings">
          <legend>{t('settings.comfort')}</legend>
          <div className="setting" role="radiogroup" aria-labelledby="text-size-label">
            <Type size={22} aria-hidden="true" />
            <span id="text-size-label" className="setting__label">
              {t('settings.textSize')}
            </span>
            <span className="comfort-settings__choices">
              {TEXT_SCALES.map((scale) => (
                <label key={scale} className="comfort-settings__choice">
                  <input type="radio" name="textScale" checked={comfort.textScale === scale} onChange={() => changeComfort({ textScale: scale })} />
                  {Math.round(scale * 100)} %
                </label>
              ))}
            </span>
          </div>
          <div className="setting">
            <Sparkles size={22} aria-hidden="true" />
            <label htmlFor="reduceMotion">{t('settings.reduceMotion')}</label>
            <input
              id="reduceMotion"
              type="checkbox"
              checked={systemReduced || comfort.reduceMotion}
              disabled={systemReduced}
              aria-describedby={systemReduced ? 'reduceMotionSystem' : undefined}
              onChange={(e) => changeComfort({ reduceMotion: e.target.checked })}
            />
            {systemReduced && (
              <small id="reduceMotionSystem" className="comfort-settings__note">
                {t('settings.reduceMotionSystem')}
              </small>
            )}
          </div>
          {hapticsAvailable() && (
            <div className="setting">
              <Smartphone size={22} aria-hidden="true" />
              <label htmlFor="haptics">{t('settings.haptics')}</label>
              <input id="haptics" type="checkbox" checked={comfort.haptics} onChange={(e) => changeComfort({ haptics: e.target.checked })} />
            </div>
          )}
        </fieldset>
        <div className="box setting">
          <Languages size={22} aria-hidden="true" />
          <label htmlFor="language">{t('settings.language')}</label>
          <select id="language" value={draft.language} onChange={(e) => setDraft({ ...draft, language: e.target.value })}>
            {LOCALES.map((locale) => (
              <option key={locale.value} value={locale.value}>
                {locale.label}
              </option>
            ))}
          </select>
        </div>
        <InstallSection />
        <RedeemCodeSection />
        <BackupSection onLoaded={handleBack} />
        <fieldset className="box save-section">
          <legend>{t('guide.heading')}</legend>
          <p>{t('guide.restartHint')}</p>
          <div className="save-section__row">
            <button type="button" className="btn" onClick={restartGuide}>
              <RotateCcw size={16} aria-hidden="true" /> {t('guide.restart')}
            </button>
          </div>
          {guideRestarted && (
            <p role="status" className="save-section__notice save-section__notice--ok">
              {t('guide.restarted')}
            </p>
          )}
        </fieldset>
      </div>
      <div className="sheet__foot">
        <button className="btn" onClick={handleBack}>
          {t('settings.back')}
        </button>
        <button className="btn btn-primary" onClick={handleApply}>
          <Check size={16} aria-hidden="true" /> {t('settings.apply')}
        </button>
      </div>
    </div>
  )
}
