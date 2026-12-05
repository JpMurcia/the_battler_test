import { tn } from '../i18n/content'
import { useRef, useState, type ReactNode } from 'react'
import { CATS } from '../data/cats'
import type { TranslationKey } from '../i18n/translations'
import { useBrand } from '../theme/useBrand'
import { useTheme } from '../theme/useTheme'
import { BattleCta } from './lobby/BattleCta'
import { Dock } from './lobby/Dock'
import { FormationDrawer } from './lobby/FormationDrawer'
import { LobbySettingsPanel } from './lobby/LobbySettingsPanel'
import { PrepPanel } from './lobby/PrepPanel'
import { QuickRail } from './lobby/QuickRail'
import { stepSaga } from './lobby/sagas'
import { StageControls } from './lobby/StageControls'
import { TopBar } from './lobby/TopBar'
import { useLobby } from './lobby/useLobby'
import { LazyStage } from './shared/LazyStage'
import './lobby/lobby.css'
import { StoragePanel } from './capsule/StoragePanel'
import { EventPanel } from './EventPanel'
import { GachaScreen } from './GachaScreen'
import { GamatotoPanel } from './GamatotoPanel'
import { MissionsPanel } from './MissionsPanel'
import { OtotoCorpsPanel } from './OtotoCorpsPanel'
import { NewsPanel } from './NewsPanel'
import { LibraryPanel } from './panels/LibraryPanel'
import type { HeroSide } from './heroes/heroTypes'
import { PanelOverlay } from './shared/PanelOverlay'
import { PlayerProfilePanel } from './PlayerProfilePanel'
import { SettingsScreen } from './SettingsScreen'
import { ShopPanel } from './ShopPanel'
import { TeamScreen } from './TeamScreen'
import { TreasureMenuScreen } from './TreasureMenuScreen'
import { UpgradeScreen } from './UpgradeScreen'
import { useTranslation } from '../i18n/useTranslation'
import { isNewPlayer, markStep } from '../tutorial/firstSteps'
import { FirstStepsCard } from '../tutorial/FirstStepsCard'
import { useMetaStore } from '../state/useMetaStore'
import type { PanelId, Screen } from '../types/screen'

interface HubScreenProps {
  onNavigate: (screen: Screen) => void
}

interface OpenPanel {
  id: PanelId
  /** specs/048: pestaña inicial de Personajes. */
  librarySide?: HeroSide
}

/** Los nombres de marca (cápsula, expedición, taller) se completan con `useBrand` en el componente. */
const PANEL_LABELS: Record<Exclude<PanelId, 'Gacha' | 'Gamatoto' | 'OtotoCorps' | 'Prep' | 'LobbySettings' | 'Library' | 'Settings' | 'Event'>, TranslationKey> = {
  Equip: 'ui.equip',
  Storage: 'panel.storage',
  Upgrade: 'ui.upgrade',
  TreasureMenu: 'panel.treasureMenu',
  PlayerProfile: 'panel.profile',
  News: 'panel.news',
  Missions: 'panel.missions',
  Shop: 'panel.shop',
}

/** specs/052: hojas del tamaño de su contenido y páginas completas. */
const SHEETS: PanelId[] = ['Shop', 'Missions', 'TreasureMenu', 'Storage', 'News', 'Gamatoto', 'OtotoCorps', 'PlayerProfile', 'Settings', 'Prep', 'LobbySettings', 'Event']
const PAGES: PanelId[] = ['Gacha', 'Library', 'Equip', 'Upgrade']

/** specs/026-navegacion-hub-mockup (FR-001..FR-004). Sustituye a `MainMenuScreen`: lobby por zonas
 * (specs/047) sobre una escena decorativa, con Equipar/Mejorar/Cápsula/Biblioteca/Ajustes/Menú de Tesoros abriéndose
 * como paneles superpuestos en vez de pantallas completas (research.md Decisión 1). */
export function HubScreen({ onNavigate }: HubScreenProps) {
  const { t } = useTranslation()
  const { brand, text } = useBrand()
  const expeditionName = text(brand.sections.expedition)
  const workshopName = text(brand.sections.workshop)
  const capsuleName = text(brand.sections.capsule)
  const panelLabels: Record<PanelId, string> = { ...(Object.fromEntries(Object.entries(PANEL_LABELS).map(([id, key]) => [id, t(key)])) as Record<keyof typeof PANEL_LABELS, string>), Gacha: capsuleName, Gamatoto: expeditionName, OtotoCorps: workshopName, Prep: t('lobby.prep'), LobbySettings: t('lobby.customize'), Library: t('lobby.heroes'), Settings: t('settings.heading'), Event: t('event.title') }
  const { theme } = useTheme()
  const { lobby, sagas, saga, ownedCatIds, saveLobby } = useLobby()
  const zoneRef = useRef<HTMLDivElement>(null)
  const pokeRef = useRef(0)
  const heroName = tn(CATS.find((cat) => cat.id === lobby.heroCatId)?.name)
  const stepTo = (step: 1 | -1) => saveLobby({ regionId: stepSaga(sagas, lobby.regionId, step) })

  const [openPanels, setOpenPanels] = useState<OpenPanel[]>([])
  const open = (id: PanelId, opts?: Omit<OpenPanel, 'id'>) => {
    // specs/058 (FR-006): abrir la Cápsula cumple su paso de la guía (solo en partidas que llevan la guía, FR-007).
    if (id === 'Gacha') {
      const { settings, completedLevelIds, updateSettings } = useMetaStore.getState()
      const { tutorial } = settings
      if (isNewPlayer({ tutorial, completedLevelCount: completedLevelIds.length }) && !tutorial?.done.includes('capsule')) {
        updateSettings({ tutorial: markStep(tutorial, 'capsule') })
      }
    }
    setOpenPanels((stack) => [...stack, { id, ...opts }])
  }
  const close = () => setOpenPanels((stack) => stack.slice(0, -1))
  const active = openPanels[openPanels.length - 1]

  /** contracts/panel-shell.md: único adaptador que no ignora siempre el destino recibido — `UpgradeScreen`
   * es el único punto de entrada existente a Equipar/Biblioteca/Menú de Tesoros desde dentro de otro panel (FR-013). */
  const handleUpgradeNavigate = (dest: Screen) => {
    if (dest === 'Team') open('Equip')
    else if (dest === 'CatGuide' || dest === 'EnemyGuide') open('Library', { librarySide: dest === 'EnemyGuide' ? 'enemy' : 'ally' })
    else if (dest === 'TreasureMenu') open('TreasureMenu')
    else close() // dest === 'MainMenu'
  }

  let panelContent: ReactNode = null
  switch (active?.id) {
    case 'Settings':
      panelContent = <SettingsScreen onNavigate={() => close()} />
      break
    case 'Equip':
      panelContent = <TeamScreen />
      break
    case 'Upgrade':
      panelContent = <UpgradeScreen onNavigate={handleUpgradeNavigate} />
      break
    case 'Gacha':
      panelContent = <GachaScreen onOpenStorage={() => open('Storage')} />
      break
    case 'Storage':
      panelContent = <StoragePanel onRoll={() => setOpenPanels([{ id: 'Gacha' }])} />
      break
    case 'Library':
      panelContent = <LibraryPanel initialSide={active.librarySide} />
      break
    case 'TreasureMenu':
      panelContent = <TreasureMenuScreen />
      break
    case 'PlayerProfile':
      panelContent = <PlayerProfilePanel onOpenSettings={() => open('Settings')} onCustomize={() => open('LobbySettings')} />
      break
    case 'News':
      panelContent = <NewsPanel onOpen={open} />
      break
    case 'Missions':
      panelContent = <MissionsPanel />
      break
    case 'Gamatoto':
      panelContent = <GamatotoPanel />
      break
    case 'OtotoCorps':
      panelContent = <OtotoCorpsPanel />
      break
    case 'Shop':
      panelContent = <ShopPanel />
      break
    case 'Event':
      panelContent = <EventPanel onMap={() => onNavigate('LevelSelect')} />
      break
    case 'Prep':
      panelContent = <PrepPanel onOpen={open} />
      break
    case 'LobbySettings':
      panelContent = <LobbySettingsPanel lobby={lobby} ownedCatIds={ownedCatIds} onChange={saveLobby} />
      break
    default:
      panelContent = null
  }

  return (
    <main className="screen hub-screen">
      <h1 className="sr-only">{text(brand.sections.base)}</h1>
      <LazyStage
        scene={lobby.mode === 'hero' ? { kind: 'hero', heroCatId: lobby.heroCatId } : { kind: 'diorama', castCatIds: saga?.castCatIds ?? [] }}
        backdropId={lobby.backdropId}
        theme={theme}
        paused={active !== undefined}
        zoneRef={zoneRef}
        pokeRef={pokeRef}
      />
      <div className="lobby">
        <TopBar avatarCatId={lobby.heroCatId} onOpen={open} />
        <QuickRail onOpen={open} onChallenges={() => onNavigate('Challenges')} />
        <StageControls
          zoneRef={zoneRef}
          mode={lobby.mode}
          title={lobby.mode === 'hero' ? heroName : tn(saga?.name)}
          onPoke={() => {
            pokeRef.current += 1
          }}
          onSwipe={stepTo}
          onCustomize={() => open('LobbySettings')}
        >
          {!active && <FirstStepsCard onGo={(step) => (step === 'win' ? onNavigate('LevelSelect') : open(step === 'upgrade' ? 'Upgrade' : 'Gacha'))} />}
        </StageControls>
        <FormationDrawer onOpen={open} />
        <div className="lobby-foot">
          <Dock onOpen={open} />
          <BattleCta sagaName={tn(saga?.name) ?? ''} canStep={sagas.length > 1} onStep={stepTo} onBattle={() => onNavigate('LevelSelect')} />
        </div>
      </div>

      {active && (
        <PanelOverlay key={active.id} labelledBy={panelLabels[active.id]} onClose={close} wide={SHEETS.includes(active.id)} page={PAGES.includes(active.id)}>
          {panelContent}
        </PanelOverlay>
      )}
    </main>
  )
}
