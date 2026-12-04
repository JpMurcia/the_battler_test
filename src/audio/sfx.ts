import { hz, type SynthLayer } from './synth'

/** specs/055-sonido (FR-004, FR-008): efectos de batalla y de interfaz. */
export type SfxId =
  | 'tap'
  | 'open'
  | 'close'
  | 'claim'
  | 'buy'
  | 'upgrade'
  | 'denied'
  | 'deploy'
  | 'hit'
  | 'allyDown'
  | 'enemyDown'
  | 'baseHit'
  | 'cannonReady'
  | 'cannonFire'
  | 'victory'
  | 'defeat'
  | 'capsuleOpen'
  | 'reveal1'
  | 'reveal2'
  | 'reveal3'
  | 'reveal4'

export interface SfxDef {
  layers: SynthLayer[]
  /** Separación mínima entre dos disparos del mismo efecto (FR-009); por defecto 50 ms. */
  minGapMs?: number
}

/** Arpegio: una nota cada `step` segundos. */
function arpeggio(notes: string[], wave: OscillatorType, step: number, dur: number, gain: number, at = 0): SynthLayer[] {
  return notes.map((note, index) => ({ wave, from: hz(note), at: at + index * step, dur, gain }))
}

/** Brillo agudo de recompensa. */
const sparkle = (at: number, gain = 0.06): SynthLayer => ({ wave: 'noise', from: 6000, to: 9000, at, dur: 0.25, gain, q: 4 })

function reveal(notes: string[], extra: SynthLayer[] = []): SfxDef {
  return { layers: [...arpeggio(notes, 'triangle', 0.07, 0.22, 0.2), ...extra] }
}

export const SFX: Record<SfxId, SfxDef> = {
  // Interfaz
  tap: { layers: [{ wave: 'triangle', from: 950, to: 700, dur: 0.045, gain: 0.22 }], minGapMs: 40 },
  open: {
    layers: [
      { wave: 'sine', from: 380, to: 900, dur: 0.13, gain: 0.2 },
      { wave: 'noise', from: 1800, to: 5000, dur: 0.11, gain: 0.05, q: 0.8 },
    ],
  },
  close: { layers: [{ wave: 'sine', from: 820, to: 340, dur: 0.11, gain: 0.18 }] },
  claim: { layers: [...arpeggio(['E6', 'G6', 'C7'], 'triangle', 0.06, 0.14, 0.18), sparkle(0.12)] },
  buy: {
    layers: [
      { wave: 'square', from: 1250, dur: 0.05, gain: 0.08 },
      { wave: 'square', from: 1680, at: 0.055, dur: 0.16, gain: 0.08 },
      sparkle(0.06, 0.04),
    ],
  },
  upgrade: {
    layers: [
      { wave: 'triangle', from: 260, to: 1040, dur: 0.32, gain: 0.14 },
      ...arpeggio(['C5', 'E5', 'G5', 'C6'], 'square', 0.07, 0.16, 0.06, 0.18),
      sparkle(0.42),
    ],
  },
  denied: {
    layers: [
      { wave: 'square', from: 190, dur: 0.07, gain: 0.09 },
      { wave: 'square', from: 150, at: 0.085, dur: 0.12, gain: 0.09 },
    ],
    minGapMs: 150,
  },

  // Batalla
  deploy: {
    layers: [
      { wave: 'sine', from: 230, to: 680, dur: 0.11, gain: 0.32 },
      { wave: 'triangle', from: 680, to: 1020, at: 0.03, dur: 0.08, gain: 0.1 },
    ],
    minGapMs: 60,
  },
  hit: {
    layers: [
      { wave: 'noise', from: 1900, to: 700, dur: 0.07, gain: 0.2, q: 1.2 },
      { wave: 'square', from: 320, to: 120, dur: 0.05, gain: 0.05 },
    ],
    minGapMs: 70,
  },
  allyDown: { layers: [{ wave: 'triangle', from: 620, to: 150, dur: 0.32, gain: 0.2 }], minGapMs: 90 },
  enemyDown: {
    layers: [
      { wave: 'square', from: 480, to: 960, dur: 0.08, gain: 0.07 },
      { wave: 'sine', from: 960, to: 1500, at: 0.06, dur: 0.1, gain: 0.14 },
      { wave: 'noise', from: 1200, to: 3000, dur: 0.16, gain: 0.07, q: 0.7 },
    ],
    minGapMs: 80,
  },
  baseHit: {
    layers: [
      { wave: 'sine', from: 130, to: 45, dur: 0.3, gain: 0.45 },
      { wave: 'noise', from: 700, to: 200, dur: 0.24, gain: 0.18, q: 0.8 },
    ],
    minGapMs: 140,
  },
  cannonReady: { layers: arpeggio(['C6', 'E6', 'G6'], 'triangle', 0.08, 0.14, 0.17) },
  cannonFire: {
    layers: [
      { wave: 'sine', from: 210, to: 38, dur: 0.6, gain: 0.55 },
      { wave: 'noise', from: 3200, to: 260, dur: 0.6, gain: 0.3, q: 0.7 },
      { wave: 'square', from: 90, to: 40, dur: 0.25, gain: 0.08 },
    ],
  },
  victory: {
    layers: [
      ...arpeggio(['C5', 'E5', 'G5'], 'square', 0.12, 0.13, 0.07),
      { wave: 'square', from: hz('C6'), at: 0.36, dur: 0.6, gain: 0.07 },
      { wave: 'triangle', from: hz('E5'), at: 0.36, dur: 0.6, gain: 0.12 },
      { wave: 'triangle', from: hz('C3'), at: 0.36, dur: 0.65, gain: 0.25 },
      sparkle(0.4, 0.07),
    ],
  },
  defeat: {
    layers: [
      ...arpeggio(['G4', 'F#4', 'F4'], 'triangle', 0.26, 0.24, 0.2),
      { wave: 'triangle', from: hz('E4'), at: 0.78, dur: 0.7, gain: 0.2 },
      { wave: 'triangle', from: hz('C3'), at: 0.78, dur: 0.75, gain: 0.18 },
    ],
  },

  // Cápsula: el revelado crece con la rareza más alta (rango 0–3 de capsuleModel → reveal1–4).
  capsuleOpen: {
    layers: [
      { wave: 'noise', from: 400, to: 4200, dur: 0.85, gain: 0.12, attack: 0.6 },
      { wave: 'sine', from: 200, to: 820, dur: 0.85, gain: 0.12, attack: 0.5 },
    ],
  },
  reveal1: reveal(['G5', 'C6']),
  reveal2: reveal(['E5', 'G5', 'C6'], [sparkle(0.16, 0.04)]),
  reveal3: reveal(['C5', 'E5', 'G5', 'C6', 'E6'], [sparkle(0.3)]),
  reveal4: reveal(
    ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'],
    [
      { wave: 'triangle', from: hz('C4'), at: 0.42, dur: 1.3, gain: 0.2 },
      { wave: 'triangle', from: hz('G5'), at: 0.42, dur: 1.3, gain: 0.1 },
      { wave: 'square', from: hz('C6'), at: 0.42, dur: 1.2, gain: 0.04 },
      { wave: 'noise', from: 5000, to: 9500, at: 0.4, dur: 1.1, gain: 0.08, q: 3 },
    ],
  ),
}

export const SFX_IDS = Object.keys(SFX) as SfxId[]

/** Sonido de revelado para el rango de rareza 0–3 de `capsuleModel.RARITY_RANK`. */
export const revealSfx = (rank: number): SfxId => (['reveal1', 'reveal2', 'reveal3', 'reveal4'] as const)[Math.max(0, Math.min(3, Math.round(rank)))]
