import { hz, type SynthLayer } from './synth'

/** specs/055-sonido (FR-005): dos pistas en bucle, compuestas para el proyecto. */
export type TrackId = 'lobby' | 'battle'

/** Una nota de patrón: Hz y número de pasos que dura. */
export interface PatternNote {
  step: number
  freq: number
  steps: number
}

export interface Track {
  id: TrackId
  bpm: number
  /** Pasos por compás (corcheas = 8). */
  stepsPerBar: number
  /** Pasos totales del bucle. */
  steps: number
  bass: PatternNote[]
  lead: PatternNote[]
  /** Un carácter por paso: k = bombo, s = caja, h = charles, . = nada. */
  drums: string
  bassWave: OscillatorType
  leadWave: OscillatorType
  bassGain: number
  leadGain: number
}

/**
 * Patrón en texto: un símbolo por paso separado por espacios. «C4» = nota, «-» = alarga la anterior,
 * «.» = silencio. Las barras «|» separan compases y se ignoran.
 */
export function parsePattern(text: string): { notes: PatternNote[]; steps: number } {
  const tokens = text.split(/\s+/).filter((token) => token && token !== '|')
  const notes: PatternNote[] = []
  tokens.forEach((token, step) => {
    if (token === '-') {
      const last = notes[notes.length - 1]
      if (last && last.step + last.steps === step) last.steps++
    } else if (token !== '.') {
      notes.push({ step, freq: hz(token), steps: 1 })
    }
  })
  return { notes, steps: tokens.length }
}

function track(
  id: TrackId,
  bpm: number,
  bass: string,
  lead: string,
  drums: string,
  voices: Pick<Track, 'bassWave' | 'leadWave' | 'bassGain' | 'leadGain'>,
): Track {
  const bassPattern = parsePattern(bass)
  const leadPattern = parsePattern(lead)
  const drumSteps = drums.replace(/[\s|]/g, '')
  if (bassPattern.steps !== leadPattern.steps || drumSteps.length !== bassPattern.steps) {
    throw new Error(`Pista ${id}: los patrones no tienen la misma longitud`)
  }
  return { id, bpm, stepsPerBar: 8, steps: bassPattern.steps, bass: bassPattern.notes, lead: leadPattern.notes, drums: drumSteps, ...voices }
}

/** Lobby y menús: Do mayor, tranquila y saltarina (Do – La m – Fa – Sol, dos vueltas con final distinto). */
export const LOBBY: Track = track(
  'lobby',
  104,
  `C2 . C3 . G2 . C3 . | A1 . A2 . E2 . A2 . | F1 . F2 . C2 . F2 . | G1 . G2 . D2 . G2 .
   C2 . C3 . G2 . C3 . | A1 . A2 . E2 . A2 . | F1 . F2 . G1 . G2 . | C2 . G2 . C3 . . .`,
  `E5 - G5 . C6 - G5 . | A5 - E5 . C5 - E5 . | F5 - A5 . C6 - A5 G5 | D5 - G5 - B5 - . .
   E5 - G5 . C6 - D6 . | E6 - C6 . A5 - G5 . | F5 - A5 . D6 - B5 . | C6 - - - . . . .`,
  `k . h . s . h . | k . h . s . h h | k . h . s . h . | k . h k s . h .
   k . h . s . h . | k . h . s . h h | k . h . s . h . | k . s . k . . .`,
  { bassWave: 'triangle', leadWave: 'triangle', bassGain: 0.26, leadGain: 0.13 },
)

/** Batalla: La menor, más rápida y empujada (La m – Fa – Sol – Mi). */
export const BATTLE: Track = track(
  'battle',
  138,
  `A1 A2 A1 A2 A1 A2 C3 A2 | F1 F2 F1 F2 F1 F2 A2 F2 | G1 G2 G1 G2 G1 G2 B2 G2 | E1 E2 E1 E2 G#2 E2 B2 E2
   A1 A2 A1 A2 A1 A2 C3 A2 | F1 F2 F1 F2 F1 F2 A2 F2 | G1 G2 G1 G2 G1 G2 B2 G2 | E1 E2 G#2 E2 B2 E2 G#2 B2`,
  `A4 . C5 E5 - D5 C5 B4 | A4 - . F4 A4 C5 - . | B4 . D5 G5 - F5 E5 D5 | E5 - G#4 - B4 - E5 .
   A4 . C5 E5 - A5 G5 E5 | F5 - . A4 C5 F5 - E5 | D5 . B4 G4 - B4 D5 G5 | G#5 - - E5 - B4 - .`,
  `k h s h k k s h | k h s h k k s h | k h s h k k s h | k h s h k s s s
   k h s h k k s h | k h s h k k s h | k h s h k k s h | k s k s k s s s`,
  { bassWave: 'triangle', leadWave: 'square', bassGain: 0.3, leadGain: 0.06 },
)

export const TRACKS: Record<TrackId, Track> = { lobby: LOBBY, battle: BATTLE }

export const stepSeconds = (track: Track) => 60 / track.bpm / 2

/** Capas de percusión para un carácter del patrón. */
export function drumLayers(symbol: string): SynthLayer[] {
  switch (symbol) {
    case 'k':
      return [{ wave: 'sine', from: 150, to: 42, dur: 0.16, gain: 0.5 }]
    case 's':
      return [
        { wave: 'noise', from: 1600, dur: 0.12, gain: 0.16, q: 0.7 },
        { wave: 'triangle', from: 220, to: 160, dur: 0.07, gain: 0.08 },
      ]
    case 'h':
      return [{ wave: 'noise', from: 8000, dur: 0.04, gain: 0.05, q: 1.5 }]
    default:
      return []
  }
}

/** Todas las capas que suenan en el paso `step` de la pista. */
export function stepLayers(track: Track, step: number): SynthLayer[] {
  const seconds = stepSeconds(track)
  const voice = (notes: PatternNote[], wave: OscillatorType, gain: number) =>
    notes.filter((note) => note.step === step).map((note): SynthLayer => ({ wave, from: note.freq, dur: note.steps * seconds * 0.92, gain, attack: 0.01 }))
  return [...voice(track.bass, track.bassWave, track.bassGain), ...voice(track.lead, track.leadWave, track.leadGain), ...drumLayers(track.drums[step])]
}
