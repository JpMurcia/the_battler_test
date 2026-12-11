import { useCallback, useEffect, useState } from 'react'
import { AppErrorBoundary, StatusScreen } from './AppStatus'
import { useAudioSync } from './audio/useAudioSync'
import { useComfortSync } from './comfort/useComfortSync'
import { UpdateNotice } from './pwa/UpdateNotice'
import { ToastHost } from './ui/toast/ToastHost'
import { BattleScreen } from './screens/BattleScreen'
import { ChallengesScreen } from './screens/challenges/ChallengesScreen'
import { HubScreen } from './screens/HubScreen'
import { LevelSelectScreen } from './screens/LevelSelectScreen'
import { ResultScreen } from './screens/ResultScreen'
import { TitleScreen } from './screens/TitleScreen'
import { useBrand } from './theme/useBrand'
import { useLocale } from './i18n/useTranslation'
import { useMetaStore } from './state/useMetaStore'
import type { Screen } from './types/screen'

function App() {
  const [screen, setScreen] = useState<Screen>('Title')
  const isHydrated = useMetaStore((state) => state.isHydrated)
  const hydrate = useMetaStore((state) => state.hydrate)

  const [loadFailed, setLoadFailed] = useState(false)
  const load = useCallback(() => {
    setLoadFailed(false)
    hydrate().catch((error: unknown) => {
      console.error('[specs/054] no se pudo cargar la partida', error)
      setLoadFailed(true)
    })
  }, [hydrate])

  useEffect(load, [load])

  const { brand, text } = useBrand()
  const gameName = text(brand.gameName)
  useEffect(() => {
    document.title = gameName
  }, [gameName])

  // specs/054 (FR-004): lectores de pantalla y traductores del navegador leen el idioma elegido.
  const locale = useLocale()
  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  // specs/082: escala de texto, movimiento reducido y vibración del jugador actual.
  useComfortSync(loadFailed || !isHydrated ? null : screen)

  // specs/055: música de la vista actual; sin música mientras carga o si falla la carga.
  useAudioSync(loadFailed || !isHydrated ? null : screen)

  if (loadFailed) return <StatusScreen title="app.loadError" hint="app.loadErrorHint" action={{ label: 'ui.retry', run: load }} />
  if (!isHydrated) return <StatusScreen title="app.loading" />

  return (
    <>
      <AppErrorBoundary key={screen} onReset={() => setScreen('Title')}>
        {renderScreen(screen, setScreen)}
      </AppErrorBoundary>
      {/* specs/057 (FR-007): «Nueva versión lista», nunca durante una batalla. */}
      <UpdateNotice screen={screen} />
      {/* specs/082 (US5): avisos breves de todas las pantallas. */}
      <ToastHost inBattle={screen === 'Battle'} />
    </>
  )
}

function renderScreen(screen: Screen, setScreen: (screen: Screen) => void) {
  switch (screen) {
    case 'Title':
      return <TitleScreen onNavigate={setScreen} />
    case 'MainMenu':
      return <HubScreen onNavigate={setScreen} />
    case 'LevelSelect':
      return <LevelSelectScreen onNavigate={setScreen} />
    case 'Battle':
      return <BattleScreen onNavigate={setScreen} />
    case 'Challenges':
      return <ChallengesScreen onNavigate={setScreen} />
    case 'Result':
      return <ResultScreen onNavigate={setScreen} />
    // specs/026-navegacion-hub-mockup (US2): Gacha/Upgrade/Team/Settings/CatGuide/EnemyGuide/TreasureMenu
    // ahora se montan exclusivamente dentro de HubScreen como paneles superpuestos — nunca como `screen`
    // de nivel superior. `type Screen` conserva esos valores (Regla transversal, tasks.md) para no romper
    // la firma `onNavigate: (screen: Screen) => void` de esas siete pantallas.
    default:
      return null
  }
}

export default App
