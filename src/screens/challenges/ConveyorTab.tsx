import { CheckCircle2 } from 'lucide-react'
import { CONVEYOR_REWARD, CONVEYOR_STAGES, conveyorStageId } from '../../data/modes/minigames'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { ModeStageCard } from './ModeStageCard'
import { useRewardText } from './useRewardText'

/** specs/074. Cinta transportadora: sin energía, los gatos llegan solos y se despliegan al tocarlos. */
export function ConveyorTab({ onEnter }: { onEnter: () => void }) {
  const { t } = useTranslation()
  const rewardText = useRewardText()
  const cleared = useMetaStore((state) => state.modes.conveyorCleared)
  return (
    <section className="mode-tab">
      <p className="mode-tab__lead">{t('mode.conveyor.lead')}</p>
      <div className="mode-grid">
        {Array.from({ length: CONVEYOR_STAGES }, (_, i) => i + 1).map((index) => {
          const id = conveyorStageId(index)
          const done = cleared.includes(id)
          return (
            <ModeStageCard key={id} levelId={id} title={`${t('mode.tab.conveyor')} ${index}`} onEnter={onEnter}>
              <p className="mode-card__reward">
                {done ? (
                  <>
                    <CheckCircle2 size={16} aria-hidden="true" /> {t('map.obtained')}
                  </>
                ) : (
                  `${t('mode.reward')}: ${rewardText(CONVEYOR_REWARD)}`
                )}
              </p>
            </ModeStageCard>
          )
        })}
      </div>
    </section>
  )
}
