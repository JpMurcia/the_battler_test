import { useGameStore } from '../state/useGameStore'
import { audio } from './audioEngine'
import type { SfxId } from './sfx'

type GameSnapshot = ReturnType<typeof useGameStore.getState>
type BattleView = Pick<GameSnapshot, 'status' | 'units' | 'playerBase' | 'enemyBase' | 'specialCannon' | 'energy'>

/**
 * specs/055-sonido (FR-004): efectos que tocan al pasar de `prev` a `next`. Es una función pura, porque el motor
 * no emite eventos (Constitución § VI) y aquí solo se comparan dos estados del store. Cada tipo suena una vez por tick como mucho.
 */
export function battleSoundEvents(prev: BattleView, next: BattleView): SfxId[] {
  // Al empezar o al salir de una batalla, el estado se reemplaza entero: no es un evento.
  if (prev.status !== 'InProgress') return []
  if (next.status === 'Victory') return ['victory']
  if (next.status === 'Defeat') return ['defeat']
  if (next.status !== 'InProgress') return []

  const sounds = new Set<SfxId>()
  if (next.units !== prev.units) {
    const before = new Map(prev.units.map((unit) => [unit.instanceId, unit]))
    const alive = new Set<string>()
    for (const unit of next.units) {
      const old = before.get(unit.instanceId)
      if (unit.state === 'Dead') continue
      alive.add(unit.instanceId)
      if (!old) {
        if (unit.team === 'Player') sounds.add('deploy')
      } else if (unit.hp < old.hp) {
        sounds.add('hit')
      }
    }
    for (const unit of prev.units) {
      if (unit.state === 'Dead' || alive.has(unit.instanceId)) continue
      sounds.add(unit.team === 'Player' ? 'allyDown' : 'enemyDown')
    }
  }
  if (next.playerBase.hp < prev.playerBase.hp || next.enemyBase.hp < prev.enemyBase.hp) sounds.add('baseHit')

  const wasReady = prev.specialCannon.rechargeRemaining <= 0
  const isReady = next.specialCannon.rechargeRemaining <= 0
  if (wasReady && !isReady) sounds.add('cannonFire')
  else if (!wasReady && isReady) sounds.add('cannonReady')

  if (next.energy.regenPerSecond > prev.energy.regenPerSecond) sounds.add('upgrade')
  return [...sounds]
}

/**
 * Escucha la batalla fuera de React: no provoca renders por tick. Devuelve la función que deja de escuchar.
 * La pausa baja la música y corta los efectos (FR-006).
 */
export function startBattleSounds(store: typeof useGameStore = useGameStore, engine = audio): () => void {
  engine.setDucked(store.getState().paused)
  const unsubscribe = store.subscribe((next, prev) => {
    if (next.paused !== prev.paused) {
      engine.setDucked(next.paused)
      if (next.paused) engine.stopSfx()
    }
    for (const id of battleSoundEvents(prev, next)) engine.play(id)
  })
  return () => {
    unsubscribe()
    engine.setDucked(false)
  }
}
