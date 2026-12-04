import { stepLayers, stepSeconds, type Track } from './music'
import { scheduleLayer } from './synth'

/** Cada cuánto se revisa la cola y cuánto por delante se programa (plan.md, «sequencer.ts»). */
const TICK_MS = 25
const LOOKAHEAD_SECONDS = 0.12

interface Playing {
  track: Track
  gain: GainNode
  step: number
  nextTime: number
}

export interface Sequencer {
  /** Cambia de pista con fundido; `null` desvanece la actual y no programa más. */
  play: (track: Track | null, fadeSeconds: number) => void
  readonly current: Track | null
  dispose: () => void
}

/** specs/055-sonido (FR-005): reproduce una pista en bucle hacia `output` y hace el fundido entre pistas. */
export function createSequencer(ctx: BaseAudioContext, output: AudioNode): Sequencer {
  let playing: Playing | null = null
  let timer: ReturnType<typeof setInterval> | null = null

  const schedule = () => {
    if (!playing) return
    const horizon = ctx.currentTime + LOOKAHEAD_SECONDS
    // Si el hilo se bloqueó y la cola quedó atrás, se salta al presente en vez de amontonar notas.
    if (playing.nextTime < ctx.currentTime - 0.2) playing.nextTime = ctx.currentTime + 0.05
    while (playing.nextTime < horizon) {
      for (const layer of stepLayers(playing.track, playing.step)) scheduleLayer(ctx, playing.gain, layer, playing.nextTime)
      playing.nextTime += stepSeconds(playing.track)
      playing.step = (playing.step + 1) % playing.track.steps
    }
  }

  const fadeOut = (old: Playing, fadeSeconds: number) => {
    const now = ctx.currentTime
    old.gain.gain.cancelScheduledValues(now)
    old.gain.gain.setValueAtTime(old.gain.gain.value, now)
    old.gain.gain.linearRampToValueAtTime(0, now + fadeSeconds)
    setTimeout(() => old.gain.disconnect(), (fadeSeconds + 0.5) * 1000)
  }

  return {
    get current() {
      return playing?.track ?? null
    },
    play(track, fadeSeconds) {
      if (playing?.track.id === track?.id) return
      if (playing) fadeOut(playing, fadeSeconds)
      playing = null
      if (!track) {
        if (timer) clearInterval(timer)
        timer = null
        return
      }
      const now = ctx.currentTime
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(1, now + fadeSeconds)
      gain.connect(output)
      playing = { track, gain, step: 0, nextTime: now + 0.05 }
      schedule()
      timer ??= setInterval(schedule, TICK_MS)
    },
    dispose() {
      if (timer) clearInterval(timer)
      timer = null
      playing?.gain.disconnect()
      playing = null
    },
  }
}
