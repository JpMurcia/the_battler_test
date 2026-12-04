import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface BattleCtaProps {
  sagaName: string
  canStep: boolean
  onStep: (step: 1 | -1) => void
  onBattle: () => void
}

export function BattleCta({ sagaName, canStep, onStep, onBattle }: BattleCtaProps) {
  const { t } = useTranslation()
  return (
    <div className="lobby-go">
      {canStep && (
        <button className="lobby-glass lobby-icon-button" onClick={() => onStep(-1)} aria-label={t('lobby.previousSaga')}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
      )}
      <button className="lobby-cta" onClick={onBattle}>
        {t('ui.battle')}
        <small aria-live="polite">{sagaName}</small>
      </button>
      {canStep && (
        <button className="lobby-glass lobby-icon-button" onClick={() => onStep(1)} aria-label={t('lobby.nextSaga')}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
