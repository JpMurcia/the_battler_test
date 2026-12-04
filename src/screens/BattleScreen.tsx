import { useBackHandler } from '../navigation/backStack'
import { useEffect, useRef } from 'react'
import { BattleStage } from '../game/BattleStage'
import { grantVictory } from '../state/battleRewards'
import { useGameStore } from '../state/useGameStore'
import { useMetaStore } from '../state/useMetaStore'
import type { Screen } from '../types/screen'
import { DeployBar } from './battle/DeployBar'
import { CannonControl, EnemyBaseReadout, EnergyReadout, PlayerBaseReadout, SpeedControls } from './battle/HudReadouts'
import { PausePanel } from './battle/PausePanel'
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
    const { levelId, battleSummary } = useGameStore.getState()
    if (status === 'Defeat') useMetaStore.getState().clearPendingTreasureRadar()
    else if (!battleSummary) useGameStore.setState({ battleSummary: grantVictory(levelId) })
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

export function BattleScreen({ onNavigate }: BattleScreenProps) {
  const showPause = useGameStore((state) => state.paused && state.status === 'InProgress')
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
    <div className="battle-screen">
      <div className="battle-hud">
        <PlayerBaseReadout />
        <EnemyBaseReadout />
        <SpeedControls />
      </div>
      <BattleStage />
      <div className="battle-power">
        <EnergyReadout />
        <CannonControl />
      </div>
      <DeployBar />
      {showPause && <PausePanel onLeave={leave} />}
      <BattleOutcomeWatcher onNavigate={onNavigate} />
    </div>
  )
}
