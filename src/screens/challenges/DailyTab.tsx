import { CheckCircle2 } from 'lucide-react'
import { CHALLENGES_UNLOCK_STAGES, DAILY_REWARD, dailyStageId } from '../../data/modes/dailyChallenge'
import { localDateKey } from '../../data/modes/progress'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { formatDuration } from '../shared/formatDuration'
import { useNow } from '../shared/useNow'
import { ModeStageCard } from './ModeStageCard'

/** specs/066 (US2). Reto del día: una etapa conocida con dos reglas nuevas cada día. */
export function DailyTab({ onEnter }: { onEnter: () => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const now = useNow()
  const done = useMetaStore((state) => state.modes.dailyDone.includes(localDateKey(now)))
  const wins = useMetaStore((state) => state.completedLevelIds.length)
  const tomorrow = new Date(now)
  const msLeft = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate() + 1).getTime() - now
  return (
    <section className="mode-tab">
      <p className="mode-tab__lead">{t('mode.daily.lead')}</p>
      <ModeStageCard levelId={dailyStageId(now)} title={t('mode.daily.title')} onEnter={onEnter}>
        <p className="mode-card__reward">
          {done ? (
            <>
              <CheckCircle2 size={16} aria-hidden="true" /> {t('mode.daily.done')} · {t('mode.daily.next')} {formatDuration(msLeft / 1000)}
            </>
          ) : (
            `${t('mode.reward')}: ${DAILY_REWARD.currency} ${text(brand.currencies.coin)} · ${DAILY_REWARD.gachaCurrency} ${t('gacha.credits')}`
          )}
        </p>
        {wins < CHALLENGES_UNLOCK_STAGES && <p className="mode-card__hint">{t('mode.unlockHint')}</p>}
      </ModeStageCard>
    </section>
  )
}
