import { Dice5, Flag, Gift } from 'lucide-react'
import { useState } from 'react'
import { BOARD, BOARD_MAX_DICE, LAP_REWARD, type RollResult } from '../../data/modes/board'
import { useTranslation } from '../../i18n/useTranslation'
import { rollDie } from '../../state/boardActions'
import { useMetaStore } from '../../state/useMetaStore'
import { useRewardText } from './useRewardText'

/** specs/074. Tablero: cada victoria da un dado; cada casilla, un premio. */
export function BoardTab() {
  const { t } = useTranslation()
  const rewardText = useRewardText()
  const board = useMetaStore((state) => state.modes.board)
  const [last, setLast] = useState<RollResult | null>(null)
  const cellText = (index: number) => {
    const cell = BOARD[index]
    return cell.kind === 'start' ? t('mode.board.start') : cell.kind === 'die' ? t('mode.board.extraDie') : rewardText(cell.reward)
  }
  return (
    <section className="mode-tab">
      <p className="mode-tab__lead">
        {t('mode.board.lead')} {t('mode.board.lap')}: {rewardText(LAP_REWARD)}.
      </p>
      <dl className="mode-stats">
        <div>
          <dt>{t('mode.board.dice')}</dt>
          <dd>
            {board.dice}/{BOARD_MAX_DICE}
          </dd>
        </div>
        <div>
          <dt>{t('mode.board.laps')}</dt>
          <dd>{board.laps}</dd>
        </div>
      </dl>
      <ol className="board" aria-label={t('mode.tab.board')}>
        {BOARD.map((cell, index) => (
          <li key={index} className={`board__cell board__cell--${cell.kind}${index === board.position ? ' board__cell--here' : ''}`} aria-current={index === board.position ? 'location' : undefined}>
            {cell.kind === 'start' ? <Flag size={16} aria-hidden="true" /> : cell.kind === 'die' ? <Dice5 size={16} aria-hidden="true" /> : <Gift size={16} aria-hidden="true" />}
            <small>{cellText(index)}</small>
          </li>
        ))}
      </ol>
      <button
        className="btn btn-primary mode-card__play"
        disabled={board.dice <= 0}
        onClick={() => setLast(rollDie())}
      >
        <Dice5 size={16} aria-hidden="true" /> {t('mode.board.roll')}
      </button>
      {last && (
        <p className="mode-card__reward" role="status">
          {t('mode.board.rolled')} {last.steps} → {cellText(last.position)}
          {last.lapped && ` · ${t('mode.board.lap')}: ${rewardText(LAP_REWARD)}`}
        </p>
      )}
    </section>
  )
}
