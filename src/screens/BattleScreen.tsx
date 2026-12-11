import { useBackHandler } from '../navigation/backStack'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { BattleStage } from '../game/BattleStage'
import { grantVictory, recordDefeat } from '../state/battleRewards'
import { useGameStore } from '../state/useGameStore'
import { useMetaStore } from '../state/useMetaStore'
import type { Screen } from '../types/screen'
import { DeployBar } from './battle/DeployBar'
import { Minimap } from './battle/Minimap'
import { ZoomControls } from './battle/ZoomControls'
import { setLaneBottomReserve } from '../game/graphics/layout'
import { CannonControl, CannonShot } from './battle/Cannon'
import { EnemyBaseReadout, EnergyReadout, PlayerBaseReadout, RulesReadout, SpeedControls } from './battle/HudReadouts'
import './challenges/challenges.css'
import { PausePanel } from './battle/PausePanel'
import { BattleTips } from '../tutorial/BattleTips'
import { shouldShowBattleTips } from '../tutorial/firstSteps'
import './lobby/lobby.css'
import './heroes/heroes.css'
import './shared/overlays.css'
import './map/map.css'
import './battle/battle.css'

interface BattleScreenProps {
  onNavigate: (screen: Screen) => void
}

/** Al terminar, otorga la recompensa una sola vez, guarda el resumen y navega a Result (FR-024). */
function BattleOutcomeWatcher({ onNavigate }: BattleScreenProps) {
  const status = useGameStore((state) => state.status)
  const handledRef = useRef(false)

  useEffect(() => {
    if (status === 'InProgress') handledRef.current = false
    if ((status !== 'Victory' && status !== 'Defeat') || handledRef.current) return
    handledRef.current = true
    const { levelId, battleSummary, elapsedSeconds, playerBase } = useGameStore.getState()
    const end = { elapsedSeconds, playerBase }
    if (status === 'Defeat') {
      useMetaStore.getState().clearPendingTreasureRadar()
      // specs/066: récords y fin de recorrido de los modos.
      if (!battleSummary) useGameStore.setState({ battleSummary: recordDefeat(levelId, end) })
    } else if (!battleSummary) useGameStore.setState({ battleSummary: grantVictory(levelId, end) })
    onNavigate('Result')
  }, [status, onNavigate])

  return null
}

/** La batalla se pausa sola al ocultarse la página (FR-019). */
function usePauseWhenHidden() {
  useEffect(() => {
    const onChange = () => {
      const { status, setPaused } = useGameStore.getState()
      if (document.visibilityState === 'hidden' && status === 'InProgress') setPaused(true)
    }
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])
}

/** specs/058 (US3). La primera batalla espera en pausa mientras se leen los consejos. */
function useBattleTips() {
  const [open, setOpen] = useState(() => {
    const { settings, completedLevelIds, ownedCats } = useMetaStore.getState()
    const highestCatLevel = Object.values(ownedCats).reduce((max, cat) => Math.max(max, cat.level), 0)
    return shouldShowBattleTips({ tutorial: settings.tutorial, completedLevelCount: completedLevelIds.length, highestCatLevel })
  })
  useEffect(() => {
    if (open) useGameStore.getState().setPaused(true)
  }, [open])
  const close = () => {
    const { settings, updateSettings } = useMetaStore.getState()
    updateSettings({ tutorial: { ...(settings.tutorial ?? { done: [] }), battleTipsSeen: true } })
    setOpen(false)
    useGameStore.getState().setPaused(false)
  }
  return { open, close }
}

/**
 * specs/083 (FR-002): mide cuánto alto ocupa el mando (cañón, fichas, energía) sobre el campo y lo registra para que
 * el suelo de la batalla quede por encima. Solo se recalcula al cambiar de tamaño, nunca por fotograma.
 */
function useDockReserve(screenRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const screen = screenRef.current
    if (!screen) return
    const measure = () => {
      const bottom = screen.getBoundingClientRect().bottom
      const docks = screen.querySelectorAll<HTMLElement>('.battle-cannon-slot, .deploy, .battle-energy-slot')
      let top = bottom
      for (const dock of docks) top = Math.min(top, dock.getBoundingClientRect().top)
      setLaneBottomReserve(bottom - top)
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(screen)
    for (const dock of screen.querySelectorAll('.battle-cannon-slot, .deploy, .battle-energy-slot')) observer?.observe(dock)
    return () => {
      observer?.disconnect()
      setLaneBottomReserve(0)
    }
  }, [screenRef])
}

export function BattleScreen({ onNavigate }: BattleScreenProps) {
  const tips = useBattleTips()
  const screenRef = useRef<HTMLDivElement>(null)
  useDockReserve(screenRef)
  const showPause = useGameStore((state) => state.paused && state.status === 'InProgress') && !tips.open
  usePauseWhenHidden()
  // specs/054 (FR-002): Atrás pausa; con la pausa abierta, la cierra su propia ventana.
  useBackHandler(() => {
    const { status, setPaused } = useGameStore.getState()
    if (status === 'InProgress') setPaused(true)
  })

  const leave = () => {
    useMetaStore.getState().clearPendingTreasureRadar()
    useGameStore.getState().reset()
    onNavigate('MainMenu')
  }

  return (
    <div ref={screenRef} className="battle-screen">
      <div className="battle-hud">
        <PlayerBaseReadout />
        <SpeedControls />
        <EnemyBaseReadout />
        <Minimap />
        <ZoomControls />
        <RulesReadout />
      </div>
      <BattleStage />
      <CannonShot />
      <div className="battle-cannon-slot">
        <CannonControl />
      </div>
      <DeployBar />
      <div className="battle-energy-slot">
        <EnergyReadout />
      </div>
      {showPause && <PausePanel onLeave={leave} />}
      {tips.open && <BattleTips onClose={tips.close} />}
      <BattleOutcomeWatcher onNavigate={onNavigate} />
    </div>
  )
}
