import { describe, expect, it, vi } from 'vitest'
import { create } from 'zustand'
import type { BattleUnit } from '../engine/types'
import type { AudioEngine } from './audioEngine'
import { battleSoundEvents, startBattleSounds } from './battleSounds'
import type { useGameStore } from '../state/useGameStore'

const unit = (instanceId: string, team: BattleUnit['team'], hp = 10, state: BattleUnit['state'] = 'Moving') =>
  ({ instanceId, team, hp, state }) as BattleUnit

const base = () => ({
  status: 'InProgress' as const,
  units: [unit('a', 'Player'), unit('e', 'Enemy')],
  playerBase: { hp: 100, maxHp: 100 },
  enemyBase: { hp: 100, maxHp: 100 },
  specialCannon: { rechargeRemaining: 5, rechargeDurationSeconds: 20, areaRadius: 40, damage: 50 },
  energy: { current: 0, max: 100, regenPerSecond: 5 },
})

describe('battleSoundEvents (specs/055)', () => {
  it('un tick sin cambios no suena', () => {
    const prev = base()
    expect(battleSoundEvents(prev, { ...prev, units: [...prev.units] })).toEqual([])
  })

  it('despliegue, golpe y caídas', () => {
    const prev = base()
    expect(battleSoundEvents(prev, { ...prev, units: [...prev.units, unit('b', 'Player')] })).toEqual(['deploy'])
    expect(battleSoundEvents(prev, { ...prev, units: [unit('a', 'Player', 4), unit('e', 'Enemy')] })).toEqual(['hit'])
    expect(battleSoundEvents(prev, { ...prev, units: [unit('a', 'Player')] })).toEqual(['enemyDown'])
    expect(battleSoundEvents(prev, { ...prev, units: [unit('a', 'Player', 0, 'Dead'), unit('e', 'Enemy')] })).toEqual(['allyDown'])
  })

  it('un enemigo nuevo no es un despliegue', () => {
    const prev = base()
    expect(battleSoundEvents(prev, { ...prev, units: [...prev.units, unit('e2', 'Enemy')] })).toEqual([])
  })

  it('golpe a cualquiera de las bases', () => {
    const prev = base()
    expect(battleSoundEvents(prev, { ...prev, playerBase: { hp: 90, maxHp: 100 } })).toEqual(['baseHit'])
    expect(battleSoundEvents(prev, { ...prev, enemyBase: { hp: 99, maxHp: 100 } })).toEqual(['baseHit'])
  })

  it('cañón listo y disparo', () => {
    const prev = base()
    const ready = { ...prev, specialCannon: { ...prev.specialCannon, rechargeRemaining: 0 } }
    expect(battleSoundEvents(prev, ready)).toEqual(['cannonReady'])
    expect(battleSoundEvents(ready, prev)).toEqual(['cannonFire'])
  })

  it('mejora de energía', () => {
    const prev = base()
    expect(battleSoundEvents(prev, { ...prev, energy: { ...prev.energy, regenPerSecond: 6 } })).toEqual(['upgrade'])
  })

  it('victoria y derrota suenan solas', () => {
    const prev = base()
    expect(battleSoundEvents(prev, { ...prev, status: 'Victory', enemyBase: { hp: 0, maxHp: 100 } } as never)).toEqual(['victory'])
    expect(battleSoundEvents(prev, { ...prev, status: 'Defeat' } as never)).toEqual(['defeat'])
  })

  it('empezar o salir de la batalla no suena', () => {
    const prev = base()
    expect(battleSoundEvents({ ...prev, status: 'Idle' } as never, { ...prev, units: [unit('x', 'Player')] })).toEqual([])
    expect(battleSoundEvents(prev, { ...prev, status: 'Idle', units: [] } as never)).toEqual([])
  })
})

describe('startBattleSounds (specs/055)', () => {
  const fakeEngine = () => ({ play: vi.fn(), setDucked: vi.fn(), stopSfx: vi.fn() }) as unknown as AudioEngine & Record<'play' | 'setDucked' | 'stopSfx', ReturnType<typeof vi.fn>>

  it('toca los efectos, baja la música al pausar y deja de escuchar al salir', () => {
    const store = create(() => ({ ...base(), paused: false })) as unknown as typeof useGameStore
    const engine = fakeEngine()
    const stop = startBattleSounds(store, engine)

    store.setState({ units: [...store.getState().units, unit('b', 'Player')] })
    expect(engine.play).toHaveBeenCalledWith('deploy')

    store.setState({ paused: true })
    expect(engine.setDucked).toHaveBeenLastCalledWith(true)
    expect(engine.stopSfx).toHaveBeenCalled()

    stop()
    expect(engine.setDucked).toHaveBeenLastCalledWith(false)
    store.setState({ playerBase: { hp: 1, maxHp: 100 } })
    expect(engine.play).toHaveBeenCalledTimes(1)
  })
})
