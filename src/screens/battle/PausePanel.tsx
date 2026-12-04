import { audio } from '../../audio/audioEngine'
import { tn } from '../../i18n/content'
import { useState } from 'react'
import { resolveLevel } from '../../data/events'
import { useTranslation } from '../../i18n/useTranslation'
import { enterStage } from '../../state/stageEntry'
import { useGameStore } from '../../state/useGameStore'
import { useMetaStore } from '../../state/useMetaStore'
import { UiIcon } from '../lobby/UiIcon'
import { EntryNote } from '../shared/EntryNote'
import { PanelOverlay } from '../shared/PanelOverlay'
import { useEntryBlock } from '../shared/useEntryBlock'
import '../shared/sheets.css'
import '../shared/panels.css'

/** Pausa: reanudar, sonido, reiniciar y abandonar (FR-019, FR-020). */
export function PausePanel({ onLeave }: { onLeave: () => void }) {
  const { t } = useTranslation()
  const levelId = useGameStore((state) => state.levelId)
  const block = useEntryBlock(levelId)
  const settings = useMetaStore((state) => state.settings)
  const updateSettings = useMetaStore((state) => state.updateSettings)
  const level = levelId ? resolveLevel(levelId) : undefined
  const [asking, setAsking] = useState<'restart' | 'leave' | null>(null)

  const resume = () => useGameStore.getState().setPaused(false)
  const confirm = () => {
    if (asking === 'leave') return onLeave()
    if (!levelId) return
    // El radar de la partida abandonada no pasa a la nueva (specs/017).
    useMetaStore.getState().clearPendingTreasureRadar()
    enterStage(levelId)
  }

  return (
    <PanelOverlay labelledBy={t('battle.paused')} onClose={asking ? () => setAsking(null) : resume} wide>
      <div className="sheet pause-panel">
        <h2 className="sheet__title">{t('battle.paused')}</h2>
        {asking ? (
          <>
            <p>{t(asking === 'restart' ? 'battle.restartWarn' : 'battle.leaveWarn')}</p>
            {asking === 'restart' && <EntryNote block={block} />}
            <div className="pause-panel__row">
              <button className="btn" autoFocus onClick={() => setAsking(null)}>
                {t('ui.cancel')}
              </button>
              <button className="btn btn-danger" disabled={asking === 'restart' && block !== null} onClick={confirm}>
                {t(asking === 'restart' ? 'battle.restart' : 'battle.leave')}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="pause-panel__cols">
              <div className="box">
                {level && (
                  <p className="pause-panel__stage">
                    <UiIcon name="flag" size={34} /> <b>{tn(level.name)}</b>
                  </p>
                )}
                {(['musicVolume', 'sfxVolume'] as const).map((key) => (
                  <label key={key} className="pause-panel__volume">
                    {t(`settings.${key}`)}
                    <input type="range" min={0} max={1} step={0.1} value={settings[key]} onChange={(event) => {
                        updateSettings({ [key]: Number(event.target.value) })
                        // specs/055: muestra del volumen de efectos (la pausa corta los de la batalla, no este).
                        if (key === 'sfxVolume') audio.play('tap')
                      }} />
                  </label>
                ))}
              </div>
              <div className="pause-panel__acts">
                <button className="btn btn-primary" onClick={resume}>
                  <UiIcon name="play" size={28} /> {t('battle.resume')}
                </button>
                <button className="btn" disabled={block !== null} onClick={() => setAsking('restart')}>
                  <UiIcon name="redo" size={28} /> {t('battle.restart')}
                </button>
                <button className="btn" onClick={() => setAsking('leave')}>
                  <UiIcon name="leave" size={28} /> {t('battle.leave')}
                </button>
                <EntryNote block={block} />
              </div>
            </div>
          </>
        )}
      </div>
    </PanelOverlay>
  )
}
