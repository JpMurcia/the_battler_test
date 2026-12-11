import { Star } from 'lucide-react'
import type { Level } from '../../data/levels'
import { hasStars, STAR_LEVELS, starStageId, type StarLevel } from '../../data/modes/stars'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useEntryBlock } from '../shared/useEntryBlock'

function StarButton({ level, star, onPlay }: { level: Level; star: StarLevel; onPlay: (id: string) => void }) {
  const { t } = useTranslation()
  const id = starStageId(level.id, star)
  const block = useEntryBlock(id)
  const won = useMetaStore((state) => (state.modes.stars[level.id] ?? 0) >= star)
  return (
    <button
      className={`btn star-button${won ? ' star-button--won' : ''}`}
      disabled={block !== null && block.kind !== 'energy'}
      aria-disabled={block !== null}
      onClick={() => onPlay(id)}
      aria-label={`${t('mode.star.play')} ${star}${won ? ` (${t('map.obtained')})` : ''}`}
    >
      {Array.from({ length: star }, (_, index) => (
        <Star key={index} size={14} aria-hidden="true" fill={won ? 'currentColor' : 'none'} />
      ))}
    </button>
  )
}

/** specs/067: ★2 y ★3 de una etapa ganada. */
export function StarButtons({ level, onPlay }: { level: Level; onPlay: (id: string) => void }) {
  const { t } = useTranslation()
  const completed = useMetaStore((state) => state.completedLevelIds.includes(level.id))
  if (!hasStars(level) || !completed) return null
  return (
    <div className="star-buttons" role="group" aria-label={t('mode.tab.stars')}>
      {STAR_LEVELS.map((star) => (
        <StarButton key={star} level={level} star={star} onPlay={onPlay} />
      ))}
    </div>
  )
}
