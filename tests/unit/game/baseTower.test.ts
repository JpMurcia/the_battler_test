import { Graphics } from 'pixi.js'
import { describe, expect, it } from 'vitest'
import {
  BASE_CANVAS_TO_WORLD,
  BASE_TOWER_HEIGHT,
  BASE_TOWER_WIDTH,
  domePoints,
  drawBaseHpBar,
  drawCannonCharge,
  drawMuzzleFlash,
  drawShieldDome,
  drawSmokePuff,
  getHpBarFillWidth,
  getHpFraction,
} from '../../../src/game/graphics/baseTower'

describe('getHpFraction', () => {
  it('a hp completo devuelve 1', () => {
    expect(getHpFraction(100, 100)).toBe(1)
  })

  it('a hp 0 devuelve 0', () => {
    expect(getHpFraction(0, 100)).toBe(0)
  })

  it('nunca es negativo aunque hp sea negativo', () => {
    expect(getHpFraction(-20, 100)).toBe(0)
  })

  it('nunca excede 1 aunque hp exceda maxHp', () => {
    expect(getHpFraction(150, 100)).toBe(1)
  })

  it('con maxHp 0 devuelve 0 sin dividir por cero', () => {
    expect(getHpFraction(10, 0)).toBe(0)
  })
})

describe('getHpBarFillWidth', () => {
  it('a fracción 1 llena todo el ancho', () => {
    expect(getHpBarFillWidth(1, 80)).toBe(80)
  })

  it('a fracción 0.5 llena la mitad', () => {
    expect(getHpBarFillWidth(0.5, 80)).toBe(40)
  })

  it('a fracción 0 no llena nada', () => {
    expect(getHpBarFillWidth(0, 80)).toBe(0)
  })
})

describe('dibujo de la base (specs/056)', () => {
  it('ninguna parte dinámica lanza, para ningún rol ni carga', () => {
    for (const role of ['ally', 'enemy'] as const) {
      for (const fraction of [0, 0.4, 1]) expect(() => drawBaseHpBar(new Graphics(), role, fraction)).not.toThrow()
    }
    for (const charge of [0, 0.5, 1]) expect(() => drawCannonCharge(new Graphics(), charge)).not.toThrow()
    expect(() => drawMuzzleFlash(new Graphics())).not.toThrow()
    expect(() => drawSmokePuff(new Graphics())).not.toThrow()
    expect(() => drawShieldDome(new Graphics())).not.toThrow()
  })

  it('la cúpula del escudo es solo la mitad de arriba, apoyada en el suelo', () => {
    const points = domePoints(115, 350, 100, 300, 8)
    const ys = points.filter((_, i) => i % 2 === 1)
    expect(Math.max(...ys)).toBeCloseTo(350)
    expect(Math.min(...ys)).toBeCloseTo(50)
  })

  it('la base mide lo mismo en el mundo que antes de specs/056', () => {
    expect(BASE_TOWER_WIDTH).toBe(46)
    expect(BASE_TOWER_HEIGHT).toBe(70)
    expect(230 * BASE_CANVAS_TO_WORLD).toBe(46)
  })
})
