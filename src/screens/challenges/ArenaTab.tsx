import { useState } from 'react'
import { arenaBaseLevel, arenaMultiplier, arenaStageId } from '../../data/modes/arena'
import { localWeekKey } from '../../data/modes/progress'
import { describeRules, RULE_POOL } from '../../data/stageRules'
import { tn } from '../../i18n/content'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useNow } from '../shared/useNow'
import { ModeStageCard } from './ModeStageCard'
import { RankingList } from './RankingList'

let lastPicked: string[] = []

/** specs/070 (US1). Arena semanal: eliges riesgos; más riesgo, más puntos. */
export function ArenaTab({ onEnter }: { onEnter: () => void }) {
  const { t } = useTranslation()
  const now = useNow(60_000)
  const weekKey = localWeekKey(now)
  const [picked, setPicked] = useState<string[]>(lastPicked)
  const best = useMetaStore((state) => (state.modes.arena?.weekKey === weekKey ? state.modes.arena.best : 0))
  const base = arenaBaseLevel(weekKey)
  const toggle = (id: string) => {
    const next = picked.includes(id) ? picked.filter((value) => value !== id) : [...picked, id]
    lastPicked = next
    setPicked(next)
  }
  return (
    <section className="mode-tab">
      <p className="mode-tab__lead">{t('mode.arena.lead')}</p>
      <dl className="mode-stats">
        <div>
          <dt>{t('mode.arena.week')}</dt>
          <dd>{base ? tn(base.name) : '—'}</dd>
        </div>
        <div>
          <dt>{t('mode.arena.best')}</dt>
          <dd>{best}</dd>
        </div>
        <div>
          <dt>{t('mode.arena.multiplier')}</dt>
          <dd>×{arenaMultiplier(picked)}</dd>
        </div>
      </dl>
      <div className="mode-choice" role="group" aria-label={t('mode.arena.risks')}>
        {RULE_POOL.map(({ id, rules, scoreBonus }) => {
          const [line] = describeRules(rules)
          return (
            <button key={id} className="btn" aria-pressed={picked.includes(id)} onClick={() => toggle(id)}>
              {t(line.key)}
              {line.value && ` ${line.value}`} <small>{scoreBonus >= 0 ? `+${Math.round(scoreBonus * 100)}%` : `${Math.round(scoreBonus * 100)}%`}</small>
            </button>
          )
        })}
      </div>
      <ModeStageCard levelId={arenaStageId(weekKey, picked)} title={t('mode.tab.arena')} onEnter={onEnter} />
      <RankingList board="arena" weekKey={weekKey} />
    </section>
  )
}
