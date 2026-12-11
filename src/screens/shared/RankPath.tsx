import { tn } from '../../i18n/content'
import { toastReward } from '../../ui/toast/rewardToast'
import { BATTLE_ITEMS } from '../../data/battleItems'
import { USER_RANK_THRESHOLDS } from '../../data/userRankThresholds'
import { useTranslation } from '../../i18n/useTranslation'
import { characterLevelOf, useMetaStore } from '../../state/useMetaStore'
import { UiIcon } from '../lobby/UiIcon'
import { ITEM_LOOK } from './itemLook'
import './panels.css'

/** specs/019-rango-de-usuario: umbrales de rango y su reclamo. */
export function RankPath() {
  const { t } = useTranslation()
  const rank = useMetaStore((state) => characterLevelOf(state.ownedCats))
  const claimedRanks = useMetaStore((state) => state.claimedRankThresholds)
  const claim = useMetaStore((state) => state.claimRankThreshold)

  return (
    <section className="box">
      <header>
        <UiIcon name="star" size={30} />
        <h2>{t('profile.path')}</h2>
        <b>{`${t('rank.user')}: ${rank}`}</b>
      </header>
      <ul className="track">
        {USER_RANK_THRESHOLDS.map(({ rank: goal, reward }) => {
          const claimed = claimedRanks.includes(goal)
          const reached = rank >= goal
          const look = ITEM_LOOK[reward.itemId]
          return (
            <li key={goal} className={reached ? undefined : 'track--locked'}>
              <span className={`tile tile--${look?.tile ?? 'lilac'}`}>
                <UiIcon name={look?.icon ?? 'star'} size={44} />
              </span>
              <b>{`${t('rank.label')} ${goal}: ${tn(BATTLE_ITEMS.find((item) => item.id === reward.itemId)?.name) ?? reward.itemId} ×${reward.count}${claimed ? t('ui.claimedTag') : ''}`}</b>
              {!claimed && (
                <button data-sfx="claim" className={`btn${reached ? ' btn-primary' : ''}`} disabled={!reached} onClick={() => claim(goal) && toastReward(`${tn(BATTLE_ITEMS.find((item) => item.id === reward.itemId)?.name) ?? reward.itemId} ×${reward.count}`)} aria-describedby={reached ? undefined : `rank-${goal}`}>
                  {t('ui.claim')}
                </button>
              )}
              {!reached && (
                <span className="sheet__dim" id={`rank-${goal}`}>
                  <UiIcon name="lock" size={18} /> {t('profile.locked')}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
