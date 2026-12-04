import { useRef } from 'react'
import { MISSIONS } from '../../data/missions'
import { useTranslation } from '../../i18n/useTranslation'
import { useMetaStore } from '../../state/useMetaStore'
import { useBrand } from '../../theme/useBrand'
import type { PanelId } from '../../types/screen'
import { UiIcon, type UiIconName } from './UiIcon'
import { useScrollCue } from '../shared/useScrollCue'
import '../shared/scroll-cue.css'

interface DockProps {
  onOpen: (id: PanelId) => void
}

export function Dock({ onOpen }: DockProps) {
  const { t } = useTranslation()
  const cueRef = useRef<HTMLElement>(null)
  useScrollCue(cueRef)
  const { brand, text } = useBrand()
  const missionProgress = useMetaStore((state) => state.missionProgress)
  const claimedMissionIds = useMetaStore((state) => state.claimedMissionIds)
  const storedCapsules = useMetaStore((state) => state.gachaStorage.length)
  // specs/033 (FR-005): misiones completadas y sin reclamar todavía.
  const pendingMissions = MISSIONS.filter((mission) => (missionProgress[mission.metric] ?? 0) >= mission.target && !claimedMissionIds.includes(mission.id)).length

  const items: { icon: UiIconName; label: string; badge?: number; open: () => void }[] = [
    { icon: 'missions', label: t('panel.missions'), badge: pendingMissions, open: () => onOpen('Missions') },
    { icon: 'prep', label: t('lobby.prep'), open: () => onOpen('Prep') },
    { icon: 'heroes', label: t('lobby.heroes'), open: () => onOpen('Library') },
    { icon: 'capsule', label: text(brand.sections.capsule), open: () => onOpen('Gacha') },
    { icon: 'treasures', label: t('lobby.treasures'), open: () => onOpen('TreasureMenu') },
    { icon: 'storage', label: t('panel.storage'), badge: storedCapsules, open: () => onOpen('Storage') },
  ]

  return (
    <nav ref={cueRef} className="lobby-glass lobby-dock" aria-label={t('menu.heading')}>
      {items.map((item) => (
        <button key={item.icon} className="lobby-dock__button" onClick={item.open} title={item.label}>
          <UiIcon name={item.icon} size={30} />
          <span>{item.label}</span>
          {!!item.badge && <span className="hub-dock__badge">{item.badge}</span>}
        </button>
      ))}
    </nav>
  )
}
