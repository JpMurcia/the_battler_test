import { Zap } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'
import type { EntryBlock } from '../../state/stageEntry'
import { formatDuration } from './formatDuration'

/** Por qué no se puede entrar todavía (FR-014). */
export function EntryNote({ block }: { block: EntryBlock | null }) {
  const { t } = useTranslation()
  if (!block) return null
  return (
    <p className="entry-note" role="status">
      {block.kind === 'locked' && `${t('map.block.locked')}: ${block.previousName}`}
      {block.kind === 'event' && t('map.block.event')}
      {block.kind === 'mode' && t('mode.unlockHint')}
      {block.kind === 'energy' && (
        <>
          <Zap size={16} aria-hidden="true" />
          {t('map.block.energy')}: {block.missing}
          {block.waitSeconds !== null && ` · ${formatDuration(Math.ceil(block.waitSeconds / 60) * 60)}`}
        </>
      )}
    </p>
  )
}
