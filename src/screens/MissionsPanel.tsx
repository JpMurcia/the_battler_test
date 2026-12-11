import { tn } from '../i18n/content'
import { toastReward } from '../ui/toast/rewardToast'
import { MISSIONS, type MissionMetric } from '../data/missions'
import { useTranslation } from '../i18n/useTranslation'
import { useMetaStore } from '../state/useMetaStore'
import { useBrand } from '../theme/useBrand'
import { UiIcon, type UiIconName } from './lobby/UiIcon'
import { formatDuration } from './shared/formatDuration'
import { useNow } from './shared/useNow'
import './shared/sheets.css'

const METRIC_LOOK: Record<MissionMetric, { icon: UiIconName; tile: string }> = {
  levelsCompleted: { icon: 'flag', tile: 'rose' },
  unitsDeployed: { icon: 'heroes', tile: 'straw' },
  enemiesDefeated: { icon: 'swords', tile: 'sky' },
}
const DAY_MS = 86_400_000

/** Las misiones cambian de día en UTC (`getDateKey`). */
function RenewTimer() {
  const { t } = useTranslation()
  const now = useNow()
  return (
    <p>
      <UiIcon name="hour" size={18} /> {t('missions.renew')} {formatDuration((DAY_MS - (now % DAY_MS)) / 1000)}
    </p>
  )
}

/** specs/033-misiones-catnip-challenges (US1), rehecha en specs/052. Progreso siempre recortado a `target`
 * (research.md Decisión 4): el contador interno puede superarlo, la UI nunca lo muestra. */
export function MissionsPanel() {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const missionProgress = useMetaStore((state) => state.missionProgress)
  const claimedMissionIds = useMetaStore((state) => state.claimedMissionIds)
  const claimMission = useMetaStore((state) => state.claimMission)
  const claimedCount = MISSIONS.filter(({ id }) => claimedMissionIds.includes(id)).length

  return (
    <div className="sheet">
      <h1>{t('panel.missions')}</h1>
      <div className="sheet__body">
        <section className="ribbon">
          <UiIcon name="missions" size={72} />
          <div>
            <h2>
              {claimedCount} {t('heroes.of')} {MISSIONS.length} {t('missions.claimed')}
            </h2>
            <span className="lobby-bar" aria-hidden="true">
              <i style={{ width: `${(claimedCount / MISSIONS.length) * 100}%` }} />
            </span>
            <RenewTimer />
          </div>
        </section>
        <ul className="missions">
          {MISSIONS.map((mission) => {
            const rawProgress = missionProgress[mission.metric] ?? 0
            const displayProgress = Math.min(rawProgress, mission.target)
            const claimed = claimedMissionIds.includes(mission.id)
            const completed = rawProgress >= mission.target
            const look = METRIC_LOOK[mission.metric]
            return (
              <li key={mission.id} className={`mission${claimed ? ' mission--done' : completed ? ' mission--ready' : ''}`}>
                <span className={`tile tile--${look.tile}`}>
                  <UiIcon name={look.icon} size={46} />
                </span>
                <span className="mission__main">
                  <b>{tn(mission.description)}</b>
                  <span className="lobby-bar" aria-hidden="true">
                    <i style={{ width: `${(displayProgress / mission.target) * 100}%` }} />
                  </span>
                  <span className="sheet__dim">{`${displayProgress}/${mission.target}`}</span>
                </span>
                <span className="mission__reward" title={text(brand.currencies.coin)}>
                  <UiIcon name="coin" size={24} />
                  <span className="sr-only">{text(brand.currencies.coin)}: </span>
                  {mission.currencyReward}
                </span>
                {claimed ? (
                  <span className="mission__state">{t('ui.claimed')}</span>
                ) : completed ? (
                  <button data-sfx="claim" className="btn btn-primary" onClick={() => claimMission(mission.id) && toastReward(`${mission.currencyReward} ${text(brand.currencies.coin)}`)}>
                    {t('ui.claim')}
                  </button>
                ) : (
                  <span className="mission__state">{t('missions.ongoing')}</span>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
