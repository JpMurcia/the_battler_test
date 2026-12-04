import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createAudioEngine, MAX_VOICES, volumeToGain } from './audioEngine'
import { asAudioContext, FakeAudioContext } from './fakeAudioContext'
import { SFX } from './sfx'

const sourcesOf = (id: keyof typeof SFX) => SFX[id].layers.length

function setup() {
  const ctx = new FakeAudioContext()
  let clock = 0
  const engine = createAudioEngine({ createContext: () => asAudioContext(ctx), now: () => clock })
  const advance = (ms: number) => {
    clock += ms
  }
  return { ctx, engine, advance }
}

/** Ganancias de la cadena, en el orden en que `build` las crea. */
const busGains = (ctx: FakeAudioContext) => ({ master: ctx.gains[0], sfx: ctx.gains[1], music: ctx.gains[2], duck: ctx.gains[3] })

describe('audioEngine (specs/055)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('no suena nada antes del primer gesto', () => {
    const { ctx, engine } = setup()
    engine.play('tap')
    expect(ctx.startedSources).toBe(0)
    expect(engine.unlocked).toBe(false)
  })

  it('sin AudioContext queda en silencio y sin errores', () => {
    const engine = createAudioEngine({ createContext: () => null })
    expect(() => {
      engine.unlock()
      engine.setVolumes({ music: 0.5, sfx: 0.5 })
      engine.play('hit')
      engine.setMusic('battle')
      engine.setDucked(true)
      engine.stopSfx()
      engine.setHidden(true)
    }).not.toThrow()
    expect(engine.unlocked).toBe(false)
  })

  it('tras desbloquear, un efecto programa sus capas', async () => {
    const { ctx, engine } = setup()
    engine.unlock()
    await Promise.resolve()
    engine.play('deploy')
    expect(ctx.startedSources).toBe(sourcesOf('deploy'))
  })

  it('aplica los volúmenes guardados y el de previsualización', async () => {
    const { ctx, engine } = setup()
    engine.setVolumes({ music: 0.5, sfx: 0 })
    engine.unlock()
    const { sfx, music } = busGains(ctx)
    expect(sfx.gain.value).toBe(0)
    expect(music.gain.value).toBeCloseTo(volumeToGain(0.5) * 0.55)

    engine.previewVolumes({ music: 0, sfx: 1 })
    expect(sfx.gain.value).toBe(1)
    expect(music.gain.value).toBe(0)

    engine.previewVolumes(null)
    expect(sfx.gain.value).toBe(0)
  })

  it('volumen 0 es silencio y la curva es creciente', () => {
    expect(volumeToGain(0)).toBe(0)
    expect(volumeToGain(1)).toBe(1)
    expect(volumeToGain(0.5)).toBeLessThan(volumeToGain(0.6))
    expect(volumeToGain(2)).toBe(1)
  })

  it('respeta la separación mínima del mismo efecto', async () => {
    const { ctx, engine, advance } = setup()
    engine.unlock()
    await Promise.resolve()
    engine.play('hit')
    engine.play('hit')
    expect(ctx.startedSources).toBe(sourcesOf('hit'))
    advance(SFX.hit.minGapMs ?? 50)
    engine.play('hit')
    expect(ctx.startedSources).toBe(2 * sourcesOf('hit'))
  })

  it('nunca supera el tope de efectos simultáneos', async () => {
    const { ctx, engine, advance } = setup()
    engine.unlock()
    await Promise.resolve()
    for (let i = 0; i < MAX_VOICES + 5; i++) {
      engine.play('tap')
      advance(100)
    }
    expect(ctx.startedSources).toBe(MAX_VOICES * sourcesOf('tap'))
    // Cuando terminan los que sonaban, vuelve a haber hueco.
    ctx.currentTime = 5
    engine.play('tap')
    expect(ctx.startedSources).toBe((MAX_VOICES + 1) * sourcesOf('tap'))
  })

  it('en segundo plano no suena y el contexto se suspende', async () => {
    const { ctx, engine } = setup()
    engine.unlock()
    await Promise.resolve()
    engine.setHidden(true)
    await Promise.resolve()
    expect(ctx.state).toBe('suspended')
    engine.play('tap')
    expect(ctx.startedSources).toBe(0)
    engine.setHidden(false)
    await Promise.resolve()
    expect(ctx.state).toBe('running')
  })

  it('la pausa baja la música y la reanudación la devuelve', () => {
    const { ctx, engine } = setup()
    engine.unlock()
    const { duck } = busGains(ctx)
    engine.setDucked(true)
    expect(duck.gain.value).toBeCloseTo(0.3)
    engine.setDucked(false)
    expect(duck.gain.value).toBe(1)
  })

  it('la música programa notas y cambia de pista', async () => {
    const { ctx, engine } = setup()
    engine.setMusic('lobby')
    expect(ctx.startedSources).toBe(0)
    engine.unlock()
    await Promise.resolve()
    expect(engine.music).toBe('lobby')
    expect(ctx.startedSources).toBeGreaterThan(0)
    engine.setMusic('battle')
    expect(engine.music).toBe('battle')
    engine.setMusic(null)
    expect(engine.music).toBeNull()
  })

  it('la música retrasada entra después del retraso', () => {
    const { engine } = setup()
    engine.unlock()
    engine.setMusic('lobby', 1200)
    expect(engine.music).toBeNull()
    vi.advanceTimersByTime(1200)
    expect(engine.music).toBe('lobby')
  })
})
