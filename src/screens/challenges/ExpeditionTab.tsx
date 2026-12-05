import { Sparkles } from 'lucide-react'
import { blessingOf, EXPEDITION_STAGES, expeditionReward, expeditionStageId } from '../../data/modes/expedition'
import { describeRules } from '../../data/stageRules'
import type { TranslationKey } from '../../i18n/translations'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { ModeStageCard } from './ModeStageCard'
import { useRewardText } from './useRewardText'

function BlessingLabel({ id }: { id: string }) {
  const { t } = useTranslation()
  const blessing = blessingOf(id)
  if (!blessing) return null
  const [line] = describeRules(blessing.rules)
  return (
    <>
      <b>{t(`blessing.${id}` as TranslationKey)}</b> <small>{t(line.key)}{line.value && ` ${line.value}`}</small>
    </>
  )
}

/** specs/073. Travesía: 8 etapas seguidas, una bendición tras cada victoria; perder la termina. */
export function ExpeditionTab({ onEnter }: { onEnter: () => void }) {
  const { t } = useTranslation()
  const rewardText = useRewardText()
  const run = useMetaStore((state) => state.modes.expedition)
  const best = useMetaStore((state) => state.modes.expeditionBest)
  const updateModes = useMetaStore((state) => state.updateModes)
  const start = () => updateModes({ expedition: { seed: Date.now() % 2_147_483_647, stage: 0, blessingIds: [], offer: null } })
  const choose = (id: string) => run && updateModes({ expedition: { ...run, blessingIds: [...run.blessingIds, id], offer: null } })
  const quit = () => updateModes({ expedition: null })

  return (
    <section className="mode-tab">
      <p className="mode-tab__lead">{t('mode.exp.lead')}</p>
      <dl className="mode-stats">
        <div>
          <dt>{t('mode.exp.best')}</dt>
          <dd>
            {best}/{EXPEDITION_STAGES}
          </dd>
        </div>
        {run && (
          <div>
            <dt>{t('mode.exp.stage')}</dt>
            <dd>
              {run.stage + 1}/{EXPEDITION_STAGES}
            </dd>
          </div>
        )}
      </dl>
      {!run && (
        <button className="btn btn-primary mode-card__play" onClick={start}>
          <Sparkles size={16} aria-hidden="true" /> {t('mode.exp.start')}
        </button>
      )}
      {run?.offer && (
        <article className="box mode-card">
          <h3>{t('mode.exp.choose')}</h3>
          <div className="blessing-offer" role="group" aria-label={t('mode.exp.choose')}>
            {run.offer.map((id) => (
              <button key={id} className="btn blessing" onClick={() => choose(id)}>
                <BlessingLabel id={id} />
              </button>
            ))}
          </div>
        </article>
      )}
      {run && !run.offer && (
        <ModeStageCard levelId={expeditionStageId(run)} title={`${t('mode.exp.stage')} ${run.stage + 1}`} onEnter={onEnter}>
          <p className="mode-card__reward">
            {t('mode.reward')}: {rewardText(expeditionReward(run.stage))}
          </p>
        </ModeStageCard>
      )}
      {run && run.blessingIds.length > 0 && (
        <ul className="mode-rows" aria-label={t('mode.exp.blessings')}>
          {run.blessingIds.map((id) => (
            <li key={id}>
              <span>
                <BlessingLabel id={id} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {run && (
        <button className="btn btn-ghost mode-card__play" onClick={quit}>
          {t('mode.exp.quit')}
        </button>
      )}
    </section>
  )
}
