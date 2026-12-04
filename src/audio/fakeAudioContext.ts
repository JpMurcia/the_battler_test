/** specs/055-sonido: `AudioContext` mínimo para las pruebas (jsdom no tiene Web Audio). Solo para tests. */

export class FakeParam {
  value = 0
  setValueAtTime(value: number) {
    this.value = value
    return this
  }
  linearRampToValueAtTime(value: number) {
    this.value = value
    return this
  }
  exponentialRampToValueAtTime(value: number) {
    this.value = value
    return this
  }
  setTargetAtTime(value: number) {
    this.value = value
    return this
  }
  cancelScheduledValues() {
    return this
  }
}

class FakeNode {
  connections: unknown[] = []
  connect(target: unknown) {
    this.connections.push(target)
    return target
  }
  disconnect() {
    this.connections = []
  }
}

class FakeSource extends FakeNode {
  started = false
  onended: (() => void) | null = null
  private ctx: FakeAudioContext
  constructor(ctx: FakeAudioContext) {
    super()
    this.ctx = ctx
  }
  start() {
    this.started = true
    this.ctx.startedSources++
  }
  stop() {}
}

export class FakeAudioContext {
  currentTime = 0
  sampleRate = 8000
  state: AudioContextState = 'suspended'
  destination = new FakeNode()
  startedSources = 0
  gains: { gain: FakeParam }[] = []

  createGain() {
    const node = Object.assign(new FakeNode(), { gain: new FakeParam() })
    node.gain.value = 1
    this.gains.push(node)
    return node
  }
  createOscillator() {
    return Object.assign(new FakeSource(this), { type: 'sine', frequency: new FakeParam() })
  }
  createBufferSource() {
    return Object.assign(new FakeSource(this), { buffer: null as unknown, loop: false })
  }
  createBiquadFilter() {
    return Object.assign(new FakeNode(), { type: 'lowpass', Q: new FakeParam(), frequency: new FakeParam() })
  }
  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length)
    return { getChannelData: () => data }
  }
  resume() {
    this.state = 'running'
    return Promise.resolve()
  }
  suspend() {
    this.state = 'suspended'
    return Promise.resolve()
  }
}

/** Crea el contexto falso ya tipado como el real. */
export const asAudioContext = (fake: FakeAudioContext) => fake as unknown as AudioContext
