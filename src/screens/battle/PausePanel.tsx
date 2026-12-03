import { LogOut, Play, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { enterStage } from '../../state/stageEntry'
import { useGameStore } from '../../state/useGameStore'
import { useMetaStore } from '../../state/useMetaStore'
import { EntryNote } from '../shared/EntryNote'
import { PanelOverlay } from '../shared/PanelOverlay'
import { useEntryBlock } from '../shared/useEntryBlock'

/** Pausa: reanudar, sonido, reiniciar y abandonar (FR-019, FR-020). */
export function PausePanel({ onLeave }: { onLeave: () => void }) {
  const { t } = useTranslation()
  const levelId = useGameStore((state) => state.levelId)
  const block = useEntryBlock(levelId)
  const settings = useMetaStore((state) => state.settings)
  const updateSettings = useMetaStore((state) => state.updateSettings)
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
    <PanelOverlay labelledBy={t('battle.paused')} onClose={asking ? () => setAsking(null) : resume} compact>
      <div className="pause-panel">
        <h2>{t('battle.paused')}</h2>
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
            <button className="btn btn-primary" onClick={resume}>
              <Play size={18} aria-hidden="true" /> {t('battle.resume')}
            </button>
            {(['musicVolume', 'sfxVolume'] as const).map((key) => (
              <label key={key} className="pause-panel__volume">
                {t(`settings.${key}`)}
                <input type="range" min={0} max={1} step={0.1} value={settings[key]} onChange={(event) => updateSettings({ [key]: Number(event.target.value) })} />
              </label>
            ))}
            <EntryNote block={block} />
            <div className="pause-panel__row">
              <button className="btn" disabled={block !== null} onClick={() => setAsking('restart')}>
                <RotateCcw size={18} aria-hidden="true" /> {t('battle.restart')}
              </button>
              <button className="btn" onClick={() => setAsking('leave')}>
                <LogOut size={18} aria-hidden="true" /> {t('battle.leave')}
              </button>
            </div>
          </>
        )}
      </div>
    </PanelOverlay>
  )
}
