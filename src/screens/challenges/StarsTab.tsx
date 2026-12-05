import { useState } from 'react'
import { LEVELS } from '../../data/levels'
import { STAR_REGIONS } from '../../data/modes/stars'
import { tn } from '../../i18n/content'
import { useTranslation } from '../../i18n/useTranslation'
import { enterStage } from '../../state/stageEntry'
import { useMetaStore } from '../../state/useMetaStore'
import { StarButtons } from '../map/StarButtons'
import '../map/map.css'

/** specs/067 (US2). Las etapas ganadas de cada capítulo, con sus ★2 y ★3. */
export function StarsTab({ onEnter }: { onEnter: () => void }) {
  const { t } = useTranslation()
  const completed = useMetaStore((state) => state.completedLevelIds)
  const stars = useMetaStore((state) => state.modes.stars)
  const [chapter, setChapter] = useState(0)
  const levels = LEVELS.filter((level) => level.region === STAR_REGIONS[chapter] && completed.includes(level.id))
  const total = Object.values(stars).reduce((sum, value) => sum + value, 0)
  const play = (id: string) => {
    if (enterStage(id)) onEnter()
  }
  return (
    <section className="mode-tab">
      <p className="mode-tab__lead">{t('mode.stars.lead')}</p>
      <dl className="mode-stats">
        <div>
          <dt>{t('mode.stars.total')}</dt>
          <dd>★ {total}</dd>
        </div>
      </dl>
      <div className="mode-choice" role="group" aria-label={t('mode.chapter')}>
        {STAR_REGIONS.map((region, index) => (
          <button key={region} className="btn" aria-pressed={chapter === index} onClick={() => setChapter(index)}>
            {t('mode.chapter')} {index + 1}
          </button>
        ))}
      </div>
      {levels.length === 0 ? (
        <p className="mode-card__hint">{t('mode.stars.none')}</p>
      ) : (
        <ul className="mode-rows">
          {levels.map((level) => (
            <li key={level.id}>
              <span>{tn(level.name)}</span>
              <StarButtons level={level} onPlay={play} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
