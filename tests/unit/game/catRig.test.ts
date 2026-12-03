import { Texture } from 'pixi.js'
import { describe, expect, it } from 'vitest'
import { CAT_ART, CAT_FORM_ART } from '../../../src/game/cats/catArt'
import { CAT_ATTACK, getCatGesture, getStrike } from '../../../src/game/cats/catGestures'
import { CAT_VIEW_BOX } from '../../../src/game/cats/catBoxes'
import { getCatPortrait, getSceneFit } from '../../../src/game/cats/catPortrait'
import { CatRig } from '../../../src/game/cats/CatRig'
import { getEnemyGesture } from '../../../src/game/cats/enemyGestures'
import type { CatFrames } from '../../../src/game/cats/catTextures'

const IDS = Object.keys(CAT_ART)

describe('Gestos de los gatos — specs/050', () => {
  it('FR-007: el golpe es máximo justo al hacer daño, se prepara antes y se recupera después', () => {
    expect(getStrike(0, 1)).toBe(1)
    expect(getStrike(1, 1)).toBe(1)
    expect(getStrike(0.12, 1)).toBeLessThan(-0.8)
    expect(getStrike(0.85, 1)).toBeGreaterThan(0)
    expect(getStrike(0.5, 1)).toBe(0)
  })

  it.each([0.1, 0.3, 0.8, 4])('el golpe queda entre −1 y 1 con intervalo %s', (interval) => {
    for (let t = -0.1; t <= interval + 0.1; t += interval / 50) {
      expect(Math.abs(getStrike(t, interval))).toBeLessThanOrEqual(1)
    }
  })

  it('043 FR-007: el crítico se prepara antes y el múltiple repite los golpes', () => {
    expect(getStrike(0.3, 1, 'Critical')).toBeLessThan(getStrike(0.3, 1))
    let peaks = 0
    for (let t = 0.001, last = getStrike(1, 1, 'MultiHit', 3), rising = false; t < 0.66; t += 0.005) {
      const now = getStrike(1 - t, 1, 'MultiHit', 3)
      if (rising && now < last) peaks += 1
      rising = now > last
      last = now
    }
    expect(peaks).toBe(2) // más el inicial
  })

  it.each(['Area', 'LongRange', 'Critical'] as const)('043 FR-007: el impacto %s se distingue del único', (type) => {
    expect(getCatGesture('swing', 1, false, 1, false, type)).not.toEqual(getCatGesture('swing', 1, false, 1, false))
  })

  it.each(IDS)('FR-006: %s distingue reposo, marcha y ataque', (id) => {
    const { body } = CAT_ART[id]
    if (!body || body === 'biped') expect(CAT_ATTACK[id]).toBeDefined()
    const gesture = (walking: boolean, strike: number) =>
      body && body !== 'biped' ? getEnemyGesture(body, 0.2, walking, strike, false) : getCatGesture(CAT_ATTACK[id], 0.2, walking, strike, false)
    const [idle, walk, windup, hit] = [gesture(false, 0), gesture(true, 0), gesture(false, -1), gesture(false, 1)]
    expect(walk).not.toEqual(idle)
    expect(new Set([idle, windup, hit].map((g) => JSON.stringify({ ...g, face: '' }))).size).toBe(3)
    expect(idle.face).toBe('neutral')
    expect(hit.face).toBe('effort')
  })

  it('FR-009: con movimiento reducido el reposo está quieto y el ataque se reconoce', () => {
    expect(getCatGesture('swing', 1, true, 0, true)).toEqual(getCatGesture('swing', 3.3, true, 0, true))
    expect(getCatGesture('swing', 1, false, 1, true).face).toBe('effort')
  })
})

describe('Montaje por piezas', () => {
  it('comparte las texturas entre copias y no las destruye', () => {
    const frames: CatFrames = Object.fromEntries(['tail', 'legFar', 'armFar', 'legNear', 'body', 'head', 'headEffort', 'headBlink', 'item', 'armNear'].map((id) => [id, { texture: Texture.WHITE, x: 0, y: 0 }]))
    const a = new CatRig('basic-cat', frames)
    const b = new CatRig('basic-cat', frames)
    a.pose(1, true, 0, false)
    a.destroy()
    a.destroy()
    expect(Texture.WHITE.destroyed).toBe(false)
    expect(() => b.pose(1, false, 1, true)).not.toThrow()
  })
})

describe('Retratos', () => {
  it.each(IDS)('FR-010/011: %s tiene retrato, encuadre y el cuerpo llena el alto', (id) => {
    expect(getCatPortrait(id)).toMatch(/^data:image\/svg\+xml,/)
    const [, y, , height] = CAT_VIEW_BOX[id]
    // El dibujo llega de borde a borde con 3 unidades de aire; los pies marcan la base.
    expect((height - 6) / height).toBeGreaterThanOrEqual(0.85)
    // Lo que vuela o flota no llega al suelo.
    const airborne = CAT_ART[id].body === 'float' || CAT_ART[id].body === 'wing'
    expect(y + height).toBeGreaterThanOrEqual(airborne ? 270 : 290)
  })

  it.each(Object.keys(CAT_FORM_ART))('043 FR-010: %s tiene encuadre y retrato propios', (key) => {
    const [id, form] = key.split('@') as [string, 'Second' | 'True']
    expect(CAT_VIEW_BOX[key]).toBeDefined()
    expect(getCatPortrait(id, form)).not.toBe(getCatPortrait(id))
    // El montaje usa los pivotes de la base: no pueden cambiar.
    expect(CAT_FORM_ART[key].parts.map((part) => part.pivot)).toEqual(CAT_ART[id].parts.map((part) => part.pivot))
  })

  it('043 SC-007: ningún dibujo supera en escena un 12 % el alto del cuerpo', () => {
    for (const key of [...IDS, ...Object.keys(CAT_FORM_ART)]) {
      const [id, form] = key.split('@') as [string, 'Second' | 'True' | undefined]
      expect((getSceneFit(id, form) * (290 - CAT_VIEW_BOX[key][1])) / 284, key).toBeLessThanOrEqual(1.1201)
    }
  })

  it('043 FR-010: sin dibujo propio de la forma se usa la base', () => {
    expect(getCatPortrait('cat-recluta', 'True')).toBe(getCatPortrait('cat-recluta'))
  })

  it('una unidad sin arte por piezas no tiene retrato propio', () => {
    expect(getCatPortrait('unidad-sin-arte')).toBeUndefined()
  })
})
