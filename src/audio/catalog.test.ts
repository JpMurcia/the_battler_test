import { describe, expect, it } from 'vitest'
import { BATTLE, LOBBY, parsePattern, stepLayers, stepSeconds, TRACKS } from './music'
import { revealSfx, SFX, SFX_IDS } from './sfx'
import { hz, layerEnd, noteToMidi } from './synth'

describe('catálogo de efectos (specs/055)', () => {
  it('cada efecto tiene capas audibles y dura menos de 2,5 s', () => {
    expect(SFX_IDS).toHaveLength(21)
    for (const id of SFX_IDS) {
      const { layers } = SFX[id]
      expect(layers.length, id).toBeGreaterThan(0)
      expect(Math.max(...layers.map(layerEnd)), id).toBeLessThan(2.5)
      for (const layer of layers) {
        expect(layer.gain, id).toBeGreaterThan(0)
        expect(layer.gain, id).toBeLessThanOrEqual(0.6)
        expect(layer.from, id).toBeGreaterThan(20)
      }
    }
  })

  it('el revelado crece con la rareza', () => {
    expect(revealSfx(0)).toBe('reveal1')
    expect(revealSfx(3)).toBe('reveal4')
    expect(revealSfx(9)).toBe('reveal4')
    expect(SFX.reveal4.layers.length).toBeGreaterThan(SFX.reveal1.layers.length)
  })
})

describe('notas', () => {
  it('convierte nombres de nota', () => {
    expect(noteToMidi('A4')).toBe(69)
    expect(noteToMidi('C4')).toBe(60)
    expect(noteToMidi('G#2')).toBe(44)
    expect(hz('A4')).toBe(440)
    expect(() => noteToMidi('H2')).toThrow()
  })
})

describe('pistas de música (specs/055)', () => {
  it('interpreta notas, silencios y notas largas', () => {
    const { notes, steps } = parsePattern('C4 - . E4 | - - G4 .')
    expect(steps).toBe(8)
    expect(notes).toEqual([
      { step: 0, freq: hz('C4'), steps: 2 },
      { step: 3, freq: hz('E4'), steps: 3 },
      { step: 6, freq: hz('G4'), steps: 1 },
    ])
  })

  it('las dos pistas son bucles de 8 compases de corcheas', () => {
    for (const track of [LOBBY, BATTLE]) {
      expect(track.steps).toBe(64)
      expect(track.drums).toHaveLength(64)
      expect(track.drums).toMatch(/^[kshh.]+$/)
    }
    expect(TRACKS.battle.bpm).toBeGreaterThan(TRACKS.lobby.bpm)
  })

  it('cada paso da capas que caben en su duración', () => {
    for (const track of [LOBBY, BATTLE]) {
      for (let step = 0; step < track.steps; step++) {
        for (const layer of stepLayers(track, step)) {
          expect(layer.dur).toBeLessThanOrEqual(stepSeconds(track) * 8)
        }
      }
      expect(stepLayers(track, 0).length).toBeGreaterThan(0)
    }
  })
})
