import { Star } from 'lucide-react'
import { PUZZLE_COUNT, puzzleStageId, puzzleTeam } from '../../data/modes/minigames'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { UnitPortrait } from '../shared/UnitPortrait'
import { ModeStageCard } from './ModeStageCard'

/** specs/074. Puzles: equipo fijo; las estrellas dependen de la vida de base que quede. */
export function PuzzlesTab({ onEnter }: { onEnter: () => void }) {
  const { t } = useTranslation()
  const stars = useMetaStore((state) => state.modes.puzzleStars)
  const total = Object.values(stars).reduce((sum, value) => sum + value, 0)
  return (
    <section className="mode-tab">
      <p className="mode-tab__lead">{t('mode.puzzle.lead')}</p>
      <dl className="mode-stats">
        <div>
          <dt>{t('mode.stars.total')}</dt>
          <dd>
            ★ {total}/{PUZZLE_COUNT * 3}
          </dd>
        </div>
      </dl>
      <div className="mode-grid">
        {Array.from({ length: PUZZLE_COUNT }, (_, i) => i + 1).map((index) => {
          const id = puzzleStageId(index)
          const got = stars[id] ?? 0
          return (
            <ModeStageCard key={id} levelId={id} title={`${t('mode.tab.puzzles')} ${index}`} onEnter={onEnter}>
              <ul className="puzzle-team" aria-label={t('rule.fixedTeam')}>
                {puzzleTeam(index).map((catId) => (
                  <li key={catId}>
                    <UnitPortrait catId={catId} role="ally" />
                  </li>
                ))}
              </ul>
              <p className="mode-card__reward" aria-label={`${got}/3`}>
                {[1, 2, 3].map((value) => (
                  <Star key={value} size={16} aria-hidden="true" fill={got >= value ? 'currentColor' : 'none'} />
                ))}
              </p>
            </ModeStageCard>
          )
        })}
      </div>
    </section>
  )
}
