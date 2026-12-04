import { TRACKS, type TrackId } from './music'
import { createSequencer, type Sequencer } from './sequencer'
import { SFX, type SfxId } from './sfx'
import { layerEnd, scheduleLayer } from './synth'

/**
 * specs/055-sonido: motor de audio. Sin React ni Pixi (Constitución § VI); la UI y el store le avisan
 * de lo que pasa. Si el navegador no tiene audio o aún no hubo un toque, todo es silencio sin errores (FR-011).
 */

export interface Volumes {
  music: number
  sfx: number
}

export interface AudioEngine {
  /** Crea o reanuda el contexto. Debe llamarse dentro de un gesto del jugador (toque o tecla). */
  unlock: () => void
  readonly unlocked: boolean
  /** Volúmenes guardados, de 0 a 1 (FR-002). */
  setVolumes: (volumes: Volumes) => void
  /** Volúmenes provisionales de Ajustes; `null` vuelve a los guardados (FR-003). */
  previewVolumes: (volumes: Volumes | null) => void
  play: (id: SfxId) => void
  /** Pista de fondo; `null` = sin música. `delayMs` retrasa la entrada (resultado tras la fanfarria). */
  setMusic: (id: TrackId | null, delayMs?: number) => void
  readonly music: TrackId | null
  /** Pausa de batalla: baja la música (FR-006). */
  setDucked: (ducked: boolean) => void
  /** Corta los efectos que estén sonando. */
  stopSfx: () => void
  /** Pestaña o app en segundo plano: silencia todo (FR-007). */
  setHidden: (hidden: boolean) => void
}

/** Tope de efectos simultáneos (FR-009). */
export const MAX_VOICES = 8
export const DEFAULT_MIN_GAP_MS = 50
/** La música queda por debajo de los efectos con los dos controles al máximo. */
const MUSIC_LEVEL = 0.55
const DUCK_LEVEL = 0.3
const FADE_SECONDS = 0.9
/** Respuesta de los volúmenes: constante de tiempo de 30 ms, audible en < 0,25 s (SC-003). */
const VOLUME_TIME_CONSTANT = 0.03

/** Curva de volumen: el control es lineal al oído, no a la amplitud. 0 = silencio. */
export const volumeToGain = (volume: number) => {
  const clamped = Math.max(0, Math.min(1, volume))
  return clamped * clamped
}

interface EngineOptions {
  createContext?: () => AudioContext | null
  now?: () => number
}

function defaultCreateContext(): AudioContext | null {
  const Ctor = globalThis.AudioContext ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    return new Ctor()
  } catch {
    return null
  }
}

interface Graph {
  ctx: AudioContext
  master: GainNode
  sfxBus: GainNode
  sfxGain: GainNode
  musicGain: GainNode
  duck: GainNode
  sequencer: Sequencer
}

export function createAudioEngine({ createContext = defaultCreateContext, now = () => performance.now() }: EngineOptions = {}): AudioEngine {
  let graph: Graph | null = null
  let unsupported = false
  let saved: Volumes = { music: 1, sfx: 1 }
  let preview: Volumes | null = null
  let wantedMusic: TrackId | null = null
  let musicTimer: ReturnType<typeof setTimeout> | null = null
  let ducked = false
  let hidden = false
  const lastPlayed = new Map<SfxId, number>()
  /** Momentos (tiempo del contexto) en que acaba cada efecto en curso. */
  let voiceEnds: number[] = []

  const applyVolumes = () => {
    if (!graph) return
    const { music, sfx } = preview ?? saved
    const t = graph.ctx.currentTime
    graph.sfxGain.gain.setTargetAtTime(volumeToGain(sfx), t, VOLUME_TIME_CONSTANT)
    graph.musicGain.gain.setTargetAtTime(volumeToGain(music) * MUSIC_LEVEL, t, VOLUME_TIME_CONSTANT)
  }

  const applyMusic = (fadeSeconds = FADE_SECONDS) => {
    graph?.sequencer.play(wantedMusic ? TRACKS[wantedMusic] : null, fadeSeconds)
  }

  const newSfxBus = (g: Graph) => {
    g.sfxBus = g.ctx.createGain()
    g.sfxBus.connect(g.sfxGain)
  }

  const build = (ctx: AudioContext): Graph => {
    const master = ctx.createGain()
    master.connect(ctx.destination)
    const sfxGain = ctx.createGain()
    sfxGain.connect(master)
    const musicGain = ctx.createGain()
    const duck = ctx.createGain()
    duck.gain.value = ducked ? DUCK_LEVEL : 1
    musicGain.connect(duck)
    duck.connect(master)
    const g: Graph = { ctx, master, sfxGain, musicGain, duck, sfxBus: sfxGain, sequencer: createSequencer(ctx, musicGain) }
    newSfxBus(g)
    return g
  }

  return {
    get unlocked() {
      return graph !== null && graph.ctx.state === 'running'
    },
    get music() {
      return wantedMusic
    },

    unlock() {
      if (unsupported) return
      if (!graph) {
        const ctx = createContext()
        if (!ctx) {
          unsupported = true
          return
        }
        graph = build(ctx)
        applyVolumes()
        applyMusic(0.4)
      }
      if (!hidden && graph.ctx.state !== 'running') graph.ctx.resume().catch(() => undefined)
    },

    setVolumes(volumes) {
      saved = volumes
      applyVolumes()
    },

    previewVolumes(volumes) {
      preview = volumes
      applyVolumes()
    },

    play(id) {
      if (!graph || hidden || graph.ctx.state !== 'running') return
      const def = SFX[id]
      const at = now()
      const last = lastPlayed.get(id)
      if (last !== undefined && at - last < (def.minGapMs ?? DEFAULT_MIN_GAP_MS)) return
      const t = graph.ctx.currentTime
      voiceEnds = voiceEnds.filter((end) => end > t)
      if (voiceEnds.length >= MAX_VOICES) return
      lastPlayed.set(id, at)
      voiceEnds.push(t + Math.max(...def.layers.map(layerEnd)))
      for (const layer of def.layers) scheduleLayer(graph.ctx, graph.sfxBus, layer, t)
    },

    setMusic(id, delayMs = 0) {
      if (musicTimer) clearTimeout(musicTimer)
      musicTimer = null
      if (delayMs > 0 && id !== null) {
        wantedMusic = null
        applyMusic()
        musicTimer = setTimeout(() => {
          musicTimer = null
          wantedMusic = id
          applyMusic()
        }, delayMs)
        return
      }
      wantedMusic = id
      applyMusic()
    },

    setDucked(value) {
      ducked = value
      if (graph) graph.duck.gain.setTargetAtTime(value ? DUCK_LEVEL : 1, graph.ctx.currentTime, 0.08)
    },

    stopSfx() {
      if (!graph) return
      graph.sfxBus.disconnect()
      newSfxBus(graph)
      voiceEnds = []
    },

    setHidden(value) {
      hidden = value
      if (!graph) return
      if (value) graph.ctx.suspend().catch(() => undefined)
      else graph.ctx.resume().catch(() => undefined)
    },
  }
}

/** Motor único del juego. */
export const audio = createAudioEngine()
