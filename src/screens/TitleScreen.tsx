import { useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { useTranslation } from '../i18n/useTranslation'
import { useBrand } from '../theme/useBrand'
import { useTheme } from '../theme/useTheme'
import { useMetaStore } from '../state/useMetaStore'
import type { Screen } from '../types/screen'
import { NewsButton, SettingsButton } from './lobby/TopBar'
import { useLobby } from './lobby/useLobby'
import { NewsPanel } from './NewsPanel'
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
  const [panel, setPanel] = useState<'News' | 'Settings' | null>(null)
  const zoneRef = useRef<HTMLDivElement>(null)
  const close = () => setPanel(null)
  const patrol = [...new Set([...activeTeamCatIds, ...ownedCatIds])].slice(0, PATROL_SIZE)

  return (
    <main className="screen title-screen">
      <LazyStage scene={{ kind: 'patrol', castCatIds: patrol }} backdropId={lobby.backdropId} theme={theme} paused={panel !== null} zoneRef={zoneRef} />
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
        <button className="lobby-cta" onClick={() => onNavigate('MainMenu')}>
          <Play size={22} aria-hidden="true" /> {hasProgress ? t('title.continue') : t('title.play')}
        </button>
      </div>
      {panel && (
        <PanelOverlay labelledBy={panel === 'News' ? 'Buzón de Noticias' : t('settings.heading')} onClose={close} wide>
          {panel === 'News' ? <NewsPanel /> : <SettingsScreen onNavigate={close} />}
        </PanelOverlay>
      )}
    </main>
  )
}
