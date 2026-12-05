import { useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { useTranslation } from '../i18n/useTranslation'
import { useBrand } from '../theme/useBrand'
import { useTheme } from '../theme/useTheme'
import { currentPlayer, switchPlayer, updatePlayer } from '../players/playerRegistry'
import { reloadApp } from '../players/reloadApp'
import { usePlayers } from '../players/usePlayers'
import { characterLevelOf, useMetaStore } from '../state/useMetaStore'
import type { Screen } from '../types/screen'
import { NewsButton, SettingsButton } from './lobby/TopBar'
import { useLobby } from './lobby/useLobby'
import { NewsPanel } from './NewsPanel'
import { CreatePlayerCard } from './players/CreatePlayerCard'
import { PlayerBadge } from './players/PlayerBadge'
import { PlayerPicker } from './players/PlayerPicker'
import { SettingsScreen } from './SettingsScreen'
import { LazyStage } from './shared/LazyStage'
import { PanelOverlay } from './shared/PanelOverlay'
import './lobby/lobby.css'

interface TitleScreenProps {
  onNavigate: (screen: Screen) => void
}

const PATROL_SIZE = 4

/** specs/047 (US5). Portada: emblema de la marca sobre la escena por capas; se puede entrar antes de que cargue. */
export function TitleScreen({ onNavigate }: TitleScreenProps) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const { theme } = useTheme()
  const { lobby, ownedCatIds } = useLobby()
  const hasProgress = useMetaStore((state) => state.completedLevelIds.length > 0)
  const activeTeamCatIds = useMetaStore((state) => state.activeTeamCatIds)
  const rank = useMetaStore((state) => characterLevelOf(state.ownedCats))
  const [panel, setPanel] = useState<'News' | 'Settings' | null>(null)
  // specs/065: jugador actual del dispositivo y sus diálogos (crear, nuevo, elegir).
  const [registry, refreshPlayers] = usePlayers()
  const player = currentPlayer(registry)
  const [playerDialog, setPlayerDialog] = useState<'create' | 'new' | 'pick' | null>(null)
  const enter = () => {
    if (!player) {
      setPlayerDialog('create')
      return
    }
    updatePlayer(player.id, { lastPlayedAt: Date.now(), rank })
    onNavigate('MainMenu')
  }
  const zoneRef = useRef<HTMLDivElement>(null)
  const close = () => setPanel(null)
  const patrol = [...new Set([...activeTeamCatIds, ...ownedCatIds])].slice(0, PATROL_SIZE)

  return (
    <main className="screen title-screen">
      <LazyStage scene={{ kind: 'patrol', castCatIds: patrol }} backdropId={lobby.backdropId} theme={theme} paused={panel !== null || playerDialog !== null} zoneRef={zoneRef} />
      <div className="title-layout">
        <div className="lobby-glass title-layout__tools">
          <NewsButton onOpen={() => setPanel('News')} />
          <SettingsButton onOpen={() => setPanel('Settings')} />
        </div>
        <div>
          <h1 className="title-emblem">{text(brand.gameName)}</h1>
          <p className="title-subtitle">{text(brand.subtitle)}</p>
        </div>
        <div ref={zoneRef} className="title-layout__zone" />
        <button className="lobby-cta" onClick={enter}>
          <Play size={22} aria-hidden="true" /> {hasProgress ? t('title.continue') : t('title.play')}
        </button>
        {player && <PlayerBadge player={player} rank={rank} onSwitch={() => setPlayerDialog('pick')} />}
      </div>
      {(playerDialog === 'create' || playerDialog === 'new') && (
        <PanelOverlay labelledBy={t('player.create.title')} onClose={() => setPlayerDialog(playerDialog === 'new' ? 'pick' : null)} compact>
          <CreatePlayerCard
            hasSave={playerDialog === 'create' && hasProgress}
            onCreated={(result) => {
              if (result.needsReload) return reloadApp()
              refreshPlayers()
              setPlayerDialog(null)
              onNavigate('MainMenu')
            }}
          />
        </PanelOverlay>
      )}
      {playerDialog === 'pick' && (
        <PanelOverlay labelledBy={t('player.pick.title')} onClose={() => setPlayerDialog(null)} compact>
          <PlayerPicker
            registry={registry}
            onPick={(id) => {
              if (switchPlayer(id)) reloadApp()
              else refreshPlayers()
            }}
            onNew={() => setPlayerDialog('new')}
            onClose={() => setPlayerDialog(null)}
          />
        </PanelOverlay>
      )}
      {panel && (
        <PanelOverlay labelledBy={panel === 'News' ? t('panel.news') : t('settings.heading')} onClose={close} wide>
          {panel === 'News' ? <NewsPanel /> : <SettingsScreen onNavigate={close} />}
        </PanelOverlay>
      )}
    </main>
  )
}
