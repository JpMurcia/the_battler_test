import { SURVIVAL_COINS_PER_SECOND, SURVIVAL_ID } from '../../data/modes/survival'
import { useTranslation } from '../../i18n/useTranslation'
import { formatClock } from '../../state/modeHandlers'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { ModeStageCard } from './ModeStageCard'
import { RankingList } from './RankingList'

/** specs/070 (US2). Supervivencia: aguanta todo lo que puedas. */
export function SurvivalTab({ onEnter }: { onEnter: () => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const best = useMetaStore((state) => state.modes.survivalBest)
  return (
    <section className="mode-tab">
      <p className="mode-tab__lead">{t('mode.survival.lead')}</p>
      <dl className="mode-stats">
        <div>
          <dt>{t('mode.survival.best')}</dt>
          <dd>{formatClock(best)}</dd>
        </div>
      </dl>
      <ModeStageCard levelId={SURVIVAL_ID} title={t('mode.tab.survival')} onEnter={onEnter}>
        <p className="mode-card__reward">
          {t('mode.reward')}: {SURVIVAL_COINS_PER_SECOND} {text(brand.currencies.coin)} / s
        </p>
      </ModeStageCard>
      <RankingList board="survival" format={formatClock} />
    </section>
  )
}
