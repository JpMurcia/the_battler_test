/**
 * specs/055-sonido: una capa de sonido sintetizado. Cada efecto y cada nota de música se construye con
 * capas como esta: un oscilador o ruido filtrado, con barrido de frecuencia y envolvente de ataque y caída.
 * Sin archivos de audio (plan.md, «Decisión de origen»).
 */
export interface SynthLayer {
  /** `noise` = ruido blanco pasado por un filtro paso banda que barre de `from` a `to`. */
  wave: OscillatorType | 'noise'
  /** Frecuencia inicial en Hz (la del filtro si es ruido). */
  from: number
  /** Frecuencia final en Hz; ausente = constante. */
  to?: number
  /** Retardo desde el disparo, en segundos. */
  at?: number
  /** Duración total en segundos, ataque incluido. */
  dur: number
  /** Ganancia de pico, de 0 a 1. */
  gain: number
  /** Ataque en segundos; por defecto 5 ms, para que no haya chasquido. */
  attack?: number
  /** Resonancia del filtro de ruido; por defecto 1. */
  q?: number
}

const SILENT = 0.0001

/** Nota MIDI → Hz (A4 = 69 = 440 Hz). */
export const midiToHz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)

const NOTE_OFFSETS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

/** «C4», «F#2», «Bb3» → nota MIDI. */
export function noteToMidi(name: string): number {
  const match = /^([A-G])([#b]?)(-?\d)$/.exec(name)
  if (!match) throw new Error(`Nota no válida: ${name}`)
  const [, letter, accidental, octave] = match
  const shift = accidental === '#' ? 1 : accidental === 'b' ? -1 : 0
  return (Number(octave) + 1) * 12 + NOTE_OFFSETS[letter] + shift
}

/** «C5» → Hz. */
export const hz = (note: string) => midiToHz(noteToMidi(note))

/** Momento en que termina la capa, relativo al disparo. */
export const layerEnd = (layer: SynthLayer) => (layer.at ?? 0) + layer.dur

const noiseBuffers = new WeakMap<BaseAudioContext, AudioBuffer>()

function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buffer = noiseBuffers.get(ctx)
  if (!buffer) {
    buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate), ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    noiseBuffers.set(ctx, buffer)
  }
  return buffer
}

/** Programa una capa en `when` (tiempo del contexto) hacia `destination`. */
export function scheduleLayer(ctx: BaseAudioContext, destination: AudioNode, layer: SynthLayer, when: number): void {
  const start = when + (layer.at ?? 0)
  const end = start + layer.dur
  const attack = Math.min(layer.attack ?? 0.005, layer.dur / 2)

  const envelope = ctx.createGain()
  envelope.gain.setValueAtTime(SILENT, start)
  envelope.gain.linearRampToValueAtTime(Math.max(layer.gain, SILENT), start + attack)
  envelope.gain.exponentialRampToValueAtTime(SILENT, end)
  envelope.connect(destination)

  let source: AudioScheduledSourceNode
  if (layer.wave === 'noise') {
    const noise = ctx.createBufferSource()
    noise.buffer = noiseBuffer(ctx)
    noise.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = layer.q ?? 1
    filter.frequency.setValueAtTime(layer.from, start)
    if (layer.to !== undefined) filter.frequency.exponentialRampToValueAtTime(layer.to, end)
    noise.connect(filter)
    filter.connect(envelope)
    source = noise
  } else {
    const osc = ctx.createOscillator()
    osc.type = layer.wave
    osc.frequency.setValueAtTime(layer.from, start)
    if (layer.to !== undefined) osc.frequency.exponentialRampToValueAtTime(layer.to, end)
    osc.connect(envelope)
    source = osc
  }
  source.start(start)
  source.stop(end + 0.02)
  source.onended = () => envelope.disconnect()
}
