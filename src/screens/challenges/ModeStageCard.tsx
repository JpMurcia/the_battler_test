import { Lock, Play, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import { resolveLevel } from '../../data/events'
import { getMissionEnergyCost } from '../../data/missionEnergyCost'
import { tn } from '../../i18n/content'
import { useTranslation } from '../../i18n/useTranslation'
import { enterStage } from '../../state/stageEntry'
import { useEntryBlock } from '../shared/useEntryBlock'
import { RulesList } from './RulesList'

interface ModeStageCardProps {
  levelId: string
  title?: string
  /** Premio o estado, ya traducido. */
  children?: ReactNode
  onEnter: () => void
  playLabel?: string
}

/** specs/066. Tarjeta de una etapa de modo: nombre, reglas, premio y «Jugar». */
export function ModeStageCard({ levelId, title, children, onEnter, playLabel }: ModeStageCardProps) {
  const { t } = useTranslation()
  const level = resolveLevel(levelId)
  const block = useEntryBlock(levelId)
  if (!level) return null
  const cost = getMissionEnergyCost(levelId)
  return (
    <article className="box mode-card">
      <header>
        <h3>{title ?? tn(level.name)}</h3>
        {cost > 0 && (
          <span className="mode-card__cost">
            <Zap size={14} aria-hidden="true" />
            <span className="sr-only">{t('map.energy')}: </span>
            {cost}
          </span>
        )}
      </header>
      <RulesList rules={level.rules} />
      {children}
      <button
        className="btn btn-primary mode-card__play"
        disabled={block !== null && block.kind !== 'energy'}
        aria-disabled={block !== null}
        onClick={() => {
          if (enterStage(levelId)) onEnter()
        }}
      >
        {block?.kind === 'mode' || block?.kind === 'locked' ? <Lock size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}{' '}
        {block?.kind === 'energy' ? t('mode.noEnergy') : block ? t('mode.locked') : (playLabel ?? t('mode.play'))}
      </button>
    </article>
  )
}
