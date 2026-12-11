import { useGameStore } from '../state/useGameStore'
import { haptics as defaultHaptics, type HapticPulse, type Haptics } from './haptics'

type GameSnapshot = ReturnType<typeof useGameStore.getState>
type BattleView = Pick<GameSnapshot, 'status' | 'units' | 'playerBase' | 'paused'>

/**
 * specs/082 (FR-006): pulsos al pasar de `prev` a `next`, como `battleSoundEvents` (specs/055): función pura sobre
 * dos estados del store, sin eventos del motor. En pausa no vibra.
 */
export function battleHapticEvents(prev: BattleView, next: BattleView): HapticPulse[] {
  if (prev.status !== 'InProgress') return []
  if (next.status === 'Victory') return ['victory']
  if (next.status === 'Defeat') return ['defeat']
  if (next.status !== 'InProgress' || next.paused) return []

  const pulses: HapticPulse[] = []
  if (next.units !== prev.units) {
    const before = new Set(prev.units.map((unit) => unit.instanceId))
    if (next.units.some((unit) => unit.team === 'Player' && unit.state !== 'Dead' && !before.has(unit.instanceId))) pulses.push('deploy')
  }
  if (next.playerBase.hp < prev.playerBase.hp) pulses.push('baseHit')
  return pulses
}

/** Escucha la batalla fuera de React (Constitución § VI). Devuelve la función que deja de escuchar. */
export function startBattleHaptics(store: typeof useGameStore = useGameStore, target: Haptics = defaultHaptics): () => void {
  return store.subscribe((next, prev) => {
    for (const pulse of battleHapticEvents(prev, next)) target.pulse(pulse)
  })
}
