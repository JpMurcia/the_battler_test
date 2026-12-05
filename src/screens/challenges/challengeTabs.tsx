import type { ReactNode } from 'react'
import type { TranslationKey } from '../../i18n/translations'
import { DailyTab } from './DailyTab'
import { ArenaTab } from './ArenaTab'
import { BoardTab } from './BoardTab'
import { ConveyorTab } from './ConveyorTab'
import { PuzzlesTab } from './PuzzlesTab'
import { ExpeditionTab } from './ExpeditionTab'
import { RewardsTab } from './RewardsTab'
import { SurvivalTab } from './SurvivalTab'
import { StarsTab } from './StarsTab'
import { TowerTab } from './TowerTab'

/** specs/066–074. Apartados de «Retos», en orden; cada spec añade el suyo aquí. */
export type ChallengeTabId = 'rewards' | 'daily' | 'stars' | 'tower' | 'arena' | 'survival' | 'expedition' | 'conveyor' | 'puzzles' | 'board'

export interface ChallengeTab {
  id: ChallengeTabId
  label: TranslationKey
  render: () => ReactNode
}

export const challengeTabs = (onEnter: () => void): ChallengeTab[] => [
  { id: 'rewards', label: 'mode.tab.rewards', render: () => <RewardsTab /> },
  { id: 'daily', label: 'mode.tab.daily', render: () => <DailyTab onEnter={onEnter} /> },
  { id: 'stars', label: 'mode.tab.stars', render: () => <StarsTab onEnter={onEnter} /> },
  { id: 'tower', label: 'mode.tab.tower', render: () => <TowerTab onEnter={onEnter} /> },
  { id: 'arena', label: 'mode.tab.arena', render: () => <ArenaTab onEnter={onEnter} /> },
  { id: 'expedition', label: 'mode.tab.expedition', render: () => <ExpeditionTab onEnter={onEnter} /> },
  { id: 'survival', label: 'mode.tab.survival', render: () => <SurvivalTab onEnter={onEnter} /> },
  { id: 'conveyor', label: 'mode.tab.conveyor', render: () => <ConveyorTab onEnter={onEnter} /> },
  { id: 'puzzles', label: 'mode.tab.puzzles', render: () => <PuzzlesTab onEnter={onEnter} /> },
  { id: 'board', label: 'mode.tab.board', render: () => <BoardTab /> },
]
