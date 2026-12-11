import { describe, expect, it, vi } from 'vitest'
import { battleHapticEvents } from '../../../src/native/battleHaptics'
import { BASE_HIT_MIN_INTERVAL_MS, createHaptics, hapticsAvailable } from '../../../src/native/haptics'

type View = Parameters<typeof battleHapticEvents>[0]
const unit = (instanceId: string, team: 'Player' | 'Enemy') => ({ instanceId, team, state: 'Walking' }) as unknown as View['units'][number]
const view = (patch: Partial<View> = {}): View => ({ status: 'InProgress', units: [], playerBase: { hp: 100, maxHp: 100 }, paused: false, ...patch })

describe('specs/082 — vibración', () => {
  it('no hay vibración en el navegador (FR-007)', () => {
    expect(hapticsAvailable()).toBe(false)
  })

  it('pulsos de despliegue, golpe a la base propia, victoria y derrota (FR-006)', () => {
    const prev = view()
    expect(battleHapticEvents(prev, view({ units: [unit('a', 'Player')] }))).toEqual(['deploy'])
    expect(battleHapticEvents(prev, view({ units: [unit('e', 'Enemy')] }))).toEqual([])
    expect(battleHapticEvents(prev, view({ playerBase: { hp: 90, maxHp: 100 } }))).toEqual(['baseHit'])
    expect(battleHapticEvents(prev, view({ status: 'Victory' }))).toEqual(['victory'])
    expect(battleHapticEvents(prev, view({ status: 'Defeat' }))).toEqual(['defeat'])
    expect(battleHapticEvents(prev, view({ paused: true, playerBase: { hp: 90, maxHp: 100 } }))).toEqual([])
    expect(battleHapticEvents(view({ status: 'Idle' }), view({ units: [unit('a', 'Player')] }))).toEqual([])
  })

  it('limita los golpes a la base y respeta el interruptor', () => {
    const pulse = vi.fn(() => Promise.resolve())
    const haptics = createHaptics({ pulse })
    haptics.pulse('baseHit', 0)
    haptics.pulse('baseHit', BASE_HIT_MIN_INTERVAL_MS - 1)
    haptics.pulse('baseHit', BASE_HIT_MIN_INTERVAL_MS)
    expect(pulse).toHaveBeenCalledTimes(2)

    haptics.setEnabled(false)
    haptics.pulse('victory', 10_000)
    expect(pulse).toHaveBeenCalledTimes(2)
  })

  it('sin motor de vibración no hace nada', () => {
    expect(() => createHaptics(null).pulse('deploy')).not.toThrow()
  })
})
