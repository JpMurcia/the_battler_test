import { CheckCircle2, Gift } from 'lucide-react'
import { toastReward } from '../../ui/toast/rewardToast'
import { ACHIEVEMENTS, loginState, LOGIN_REWARDS } from '../../data/modes/rewardsCalendar'
import { useTranslation } from '../../i18n/useTranslation'
import { achievementStats, claimAchievement, claimLoginReward } from '../../state/rewardActions'
import { useMetaStore } from '../../state/useMetaStore'
import { useNow } from '../shared/useNow'
import { useRewardText } from './useRewardText'

/** specs/069. Premio por días seguidos y logros. */
export function RewardsTab() {
  const { t } = useTranslation()
  const rewardText = useRewardText()
  const now = useNow(60_000)
  const meta = useMetaStore()
  const login = loginState(meta.modes.login, now)
  const stats = achievementStats(meta)
  return (
    <section className="mode-tab">
      <article className="box mode-card">
        <header>
          <h3>{t('mode.login.title')}</h3>
        </header>
        <ol className="login-days">
          {LOGIN_REWARDS.map((reward, index) => {
            const day = index + 1
            const past = day < login.day || (day === login.day && login.claimed)
            return (
              <li key={day} className={`${past ? 'login-days__past' : ''}${day === login.day ? ' login-days__today' : ''}`} aria-current={day === login.day ? 'date' : undefined}>
                <b>
                  {t('mode.login.day')} {day}
                </b>
                {past ? <CheckCircle2 size={18} aria-hidden="true" /> : <Gift size={18} aria-hidden="true" />}
                <small>{rewardText(reward)}</small>
              </li>
            )
          })}
        </ol>
        <button className="btn btn-primary mode-card__play" disabled={login.claimed} onClick={() => claimLoginReward() && toastReward(rewardText(LOGIN_REWARDS[login.day - 1]))}>
          {login.claimed ? t('mode.login.claimed') : t('mode.claim')}
        </button>
      </article>
      <h3 className="mode-tab__title">{t('mode.ach.title')}</h3>
      <ul className="mode-rows">
        {ACHIEVEMENTS.map(({ id, stat, target, reward }) => {
          const value = Math.min(stats[stat], target)
          const claimed = meta.modes.achievementsClaimed.includes(id)
          return (
            <li key={id} className={claimed ? 'mode-rows__done' : undefined}>
              <span className="achievement">
                <b>
                  {t(`ach.${stat}`)} {target}
                </b>
                <small>{rewardText(reward)}</small>
                <span className="progress-bar" aria-hidden="true">
                  <span className="progress-bar__fill progress-bar__fill--gold" style={{ width: `${(value / target) * 100}%` }} />
                </span>
              </span>
              {claimed ? (
                <CheckCircle2 size={20} aria-label={t('mode.login.claimed')} />
              ) : (
                <button className="btn" disabled={value < target} onClick={() => claimAchievement(id) && toastReward(rewardText(reward))} aria-label={`${t('mode.claim')}: ${t(`ach.${stat}`)} ${target}`}>
                  {value}/{target}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
