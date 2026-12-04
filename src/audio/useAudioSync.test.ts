import { describe, expect, it, vi } from 'vitest'
import type { AudioEngine } from './audioEngine'
import { attachAudioToDocument, musicForScreen, sfxForTarget } from './useAudioSync'

function dom(html: string) {
  const root = document.createElement('div')
  root.innerHTML = html
  document.body.append(root)
  return root
}

describe('sfxForTarget (specs/055)', () => {
  it('un botón suena «tap», también tocando su icono', () => {
    const root = dom('<button><span class="icon">x</span></button>')
    expect(sfxForTarget(root.querySelector('.icon'))).toBe('tap')
  })

  it('data-sfx elige el efecto o lo silencia', () => {
    const root = dom('<button data-sfx="claim">a</button><button data-sfx="none">b</button><button data-sfx="raro">c</button>')
    const [claim, none, unknown] = root.querySelectorAll('button')
    expect(sfxForTarget(claim)).toBe('claim')
    expect(sfxForTarget(none)).toBeNull()
    expect(sfxForTarget(unknown)).toBe('tap')
  })

  it('los controles desactivados y el texto suelto no suenan', () => {
    const root = dom('<button disabled>a</button><button aria-disabled="true">b</button><p>texto</p>')
    const [disabled, ariaDisabled] = root.querySelectorAll('button')
    expect(sfxForTarget(disabled)).toBeNull()
    expect(sfxForTarget(ariaDisabled)).toBeNull()
    expect(sfxForTarget(root.querySelector('p'))).toBeNull()
    expect(sfxForTarget(null)).toBeNull()
  })
})

describe('musicForScreen (specs/055)', () => {
  it('lobby en menús, batalla en batalla, lobby retrasado en el resultado y nada al cargar', () => {
    expect(musicForScreen('Title').track).toBe('lobby')
    expect(musicForScreen('MainMenu').track).toBe('lobby')
    expect(musicForScreen('LevelSelect').track).toBe('lobby')
    expect(musicForScreen('Battle')).toEqual({ track: 'battle', delayMs: 0 })
    expect(musicForScreen('Result')).toEqual({ track: 'lobby', delayMs: 1200 })
    expect(musicForScreen(null).track).toBeNull()
  })
})

describe('attachAudioToDocument (specs/055)', () => {
  it('desbloquea con el primer gesto, suena al tocar y se suelta', () => {
    const engine = { unlock: vi.fn(), play: vi.fn(), setHidden: vi.fn() } as unknown as AudioEngine & Record<'unlock' | 'play' | 'setHidden', ReturnType<typeof vi.fn>>
    const detach = attachAudioToDocument(engine)
    const button = dom('<button data-sfx="buy">x</button>').querySelector('button')!
    window.dispatchEvent(new Event('pointerdown'))
    button.click()
    expect(engine.unlock).toHaveBeenCalled()
    expect(engine.play).toHaveBeenCalledWith('buy')

    detach()
    button.click()
    expect(engine.play).toHaveBeenCalledTimes(1)
  })
})
