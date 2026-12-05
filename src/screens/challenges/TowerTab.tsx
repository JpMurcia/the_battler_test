import { CheckCircle2, Gift } from 'lucide-react'
import { TOWER_FLOORS, towerReward, towerStageId } from '../../data/modes/tower'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import { ModeStageCard } from './ModeStageCard'

const BIG_FLOORS = Array.from({ length: TOWER_FLOORS / 5 }, (_, index) => (index + 1) * 5)

/** specs/068. Torre Felina: el piso siguiente y los premios grandes cada 5 pisos. */
export function TowerTab({ onEnter }: { onEnter: () => void }) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const floor = useMetaStore((state) => state.modes.towerFloor)
  const next = Math.min(TOWER_FLOORS, floor + 1)
  const done = floor >= TOWER_FLOORS
  const reward = towerReward(next)
  const rewardText = (value: ReturnType<typeof towerReward>) =>
    [`${value.currency} ${text(brand.currencies.coin)}`, value.np && `${value.np} ${text(brand.currencies.np)}`, value.gachaCurrency && `${value.gachaCurrency} ${t('gacha.credits')}`].filter(Boolean).join(' · ')
  return (
    <section className="mode-tab">
      <p className="mode-tab__lead">{t('mode.tower.lead')}</p>
      <div className="tower-progress" role="progressbar" aria-label={t('mode.tab.tower')} aria-valuemin={0} aria-valuemax={TOWER_FLOORS} aria-valuenow={floor}>
        <span className="progress-bar">
          <span className="progress-bar__fill progress-bar__fill--gold" style={{ width: `${(floor / TOWER_FLOORS) * 100}%` }} />
        </span>
        <b>
          {floor}/{TOWER_FLOORS}
        </b>
      </div>
      {done ? (
        <p className="mode-card__reward">
          <CheckCircle2 size={16} aria-hidden="true" /> {t('mode.tower.done')}
        </p>
      ) : (
        <ModeStageCard levelId={towerStageId(next)} title={`${t('mode.tower.floor')} ${next}`} onEnter={onEnter}>
          <p className="mode-card__reward">
            {t('mode.reward')}: {rewardText(reward)}
          </p>
        </ModeStageCard>
      )}
      <ul className="mode-rows" aria-label={t('mode.tower.milestones')}>
        {BIG_FLOORS.map((big) => (
          <li key={big} className={floor >= big ? 'mode-rows__done' : undefined}>
            <span>
              {floor >= big ? <CheckCircle2 size={16} aria-hidden="true" /> : <Gift size={16} aria-hidden="true" />} {t('mode.tower.floor')} {big}
            </span>
            <small>{rewardText(towerReward(big))}</small>
          </li>
        ))}
      </ul>
    </section>
  )
}
