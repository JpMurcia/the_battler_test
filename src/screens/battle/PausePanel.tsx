import { Music2, Volume2 } from 'lucide-react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { audio } from '../../audio/audioEngine'
import { cannonEffectValue } from '../../data/cannonPowers'
import { resolveLevel } from '../../data/events'
import { tn } from '../../i18n/content'
import { useTranslation } from '../../i18n/useTranslation'
import { formatClock } from '../../state/modeHandlers'
import { enterStage } from '../../state/stageEntry'
import { useGameStore } from '../../state/useGameStore'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { UiIcon } from '../lobby/UiIcon'
import { EntryNote } from '../shared/EntryNote'
import { PanelOverlay } from '../shared/PanelOverlay'
import { useEntryBlock } from '../shared/useEntryBlock'
import { CannonIcon } from './Cannon'
import { useEquippedPower } from './useEquippedPower'
import '../shared/sheets.css'
import '../shared/panels.css'

/** Un gato que duerme la siesta mientras la batalla espera. Lo único que se mueve en la pausa. */
function NapCat() {
  return (
    <svg className="pz-nap" viewBox="0 0 62 46" aria-hidden="true">
      <path className="pz-nap__tail" d="M46 36c8 0 12-4 12-10" fill="none" stroke="var(--ui-bg-canvas)" strokeWidth="7" strokeLinecap="round" />
      <path className="pz-nap__tail" d="M46 36c8 0 12-4 12-10" fill="none" stroke="var(--ui-accent-gold)" strokeWidth="4" strokeLinecap="round" />
      <g className="pz-nap__body" stroke="var(--ui-bg-canvas)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M6 40c0-10 8-16 22-16s20 6 20 14v4H6z" fill="var(--ui-accent-gold)" />
        <path d="M8 32l1-10 7 6M20 26l4-8 3 8" fill="var(--ui-accent-gold)" />
        <path d="M12 33q3 2 6 0M20 33q3 2 6 0" fill="none" strokeWidth="2" />
        <path d="M30 30q4-2 6 2M34 36q4-2 6 2" fill="none" stroke="var(--ui-border-strong)" strokeWidth="2" />
      </g>
      <g className="pz-nap__z" fill="var(--ui-accent-gold)" fontFamily="serif" fontWeight="800">
        <text x="40" y="16" fontSize="10">z</text>
        <text x="46" y="11" fontSize="12">z</text>
        <text x="53" y="6" fontSize="14">Z</text>
      </g>
    </svg>
  )
}

function Chip({ children }: { children: string }) {
  return <span className="pz-chip">{children}</span>
}

/** Pausa: poder del cañón, sonido, reanudar, reiniciar y abandonar (FR-019, FR-020; specs/077). */
export function PausePanel({ onLeave }: { onLeave: () => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const levelId = useGameStore((state) => state.levelId)
  const elapsed = useGameStore((state) => Math.floor(state.elapsedSeconds))
  const speed = useGameStore((state) => state.speedMultiplier)
  const cannon = useGameStore((state) => state.specialCannon)
  const block = useEntryBlock(levelId)
  const settings = useMetaStore((state) => state.settings)
  const head = useMetaStore((state) => state.ototoBuildings.cannonHead)
  const updateSettings = useMetaStore((state) => state.updateSettings)
  const power = useEquippedPower()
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
  const effectValue = cannonEffectValue(head)
  const effectLabel = head ? t(head === 'Knockback' ? 'ability.kind.Knockback' : `ability.${head}`) : undefined
  const volume = (key: 'musicVolume' | 'sfxVolume', label: string, icon: ReactNode) => (
    <label className="pz-volume">
      {icon}
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.1}
        value={settings[key]}
        aria-label={t(`settings.${key}`)}
        onChange={(event) => {
          updateSettings({ [key]: Number(event.target.value) })
          // specs/055: muestra del volumen de efectos (la pausa corta los de la batalla, no este).
          if (key === 'sfxVolume') audio.play('tap')
        }}
      />
    </label>
  )

  return (
    <PanelOverlay labelledBy={t('battle.paused')} onClose={asking ? () => setAsking(null) : resume} wide>
      <div className="sheet pz">
        <header className="pz__head">
          <NapCat />
          <h2 className="sheet__title">{t('battle.paused')}</h2>
        </header>
        {asking ? (
          <div className="pz-ask" role="alertdialog" aria-label={t(asking === 'restart' ? 'pause.restartAsk' : 'pause.leaveAsk')}>
            <UiIcon name={asking === 'restart' ? 'redo' : 'leave'} size={56} />
            <h3>{t(asking === 'restart' ? 'pause.restartAsk' : 'pause.leaveAsk')}</h3>
            <p>{t(asking === 'restart' ? 'battle.restartWarn' : 'battle.leaveWarn')}</p>
            {asking === 'restart' && <EntryNote block={block} />}
            <div className="pz-ask__row">
              <button className="btn btn-primary" autoFocus onClick={() => setAsking(null)}>
                <UiIcon name="play" size={28} /> {t('pause.keepPlaying')}
              </button>
              <button className="btn btn-danger" disabled={asking === 'restart' && block !== null} onClick={confirm}>
                {t(asking === 'restart' ? 'battle.restart' : 'battle.leave')}
              </button>
            </div>
          </div>
        ) : (
          <div className="pz__cols">
            <div className="pz__info">
              <div className="pz-stage">
                <UiIcon name="flag" size={30} />
                <b>{level ? tn(level.name) : ''}</b>
                <span className="pz-chip pz-chip--time">
                  <UiIcon name="hour" size={16} /> {formatClock(elapsed)}
                </span>
                <span className="pz-chip">x{speed}</span>
              </div>
              <div className="pz-power" style={{ '--pw': power.color } as CSSProperties}>
                <span className="pz-power__icon">
                  <CannonIcon power={power.id} size={50} />
                </span>
                <span className="pz-power__text">
                  <small>{t('cannon.title')}</small>
                  <h3>{t(power.name)}</h3>
                  <span>{t(power.description)}</span>
                  <span className="pz-power__chips">
                    <Chip>{`${t('hero.stat.damage')} ${cannon.damage}`}</Chip>
                    <Chip>{`${t('hero.stat.range')} ${cannon.areaRadius}`}</Chip>
                    <Chip>{`${t('hero.stat.cooldown')} ${Math.round(cannon.rechargeDurationSeconds)} s`}</Chip>
                    {effectLabel && effectValue && <Chip>{`${effectLabel} ${effectValue}`}</Chip>}
                  </span>
                  <small className="pz-power__where">
                    {t('cannon.where')} {text(brand.sections.workshop)}
                  </small>
                </span>
              </div>
              <div className="pz-sound">
                {volume('musicVolume', t('pause.music'), <Music2 size={18} aria-hidden="true" />)}
                {volume('sfxVolume', t('pause.effects'), <Volume2 size={18} aria-hidden="true" />)}
              </div>
            </div>
            <div className="pz__acts">
              <button className="btn btn-primary pz__go" autoFocus onClick={resume}>
                <UiIcon name="play" size={34} />
                <span>
                  {t('battle.resume')}
                  <small>{t('pause.resumeHint')}</small>
                </span>
              </button>
              <button className="btn" disabled={block !== null} onClick={() => setAsking('restart')}>
                <UiIcon name="redo" size={28} />
                <span>
                  {t('battle.restart')}
                  <small>{t('pause.restartHint')}</small>
                </span>
              </button>
              <button className="btn pz__leave" onClick={() => setAsking('leave')}>
                <UiIcon name="leave" size={28} />
                <span>
                  {t('battle.leave')}
                  <small>{t('pause.leaveHint')}</small>
                </span>
              </button>
              <EntryNote block={block} />
            </div>
          </div>
        )}
      </div>
    </PanelOverlay>
  )
}
