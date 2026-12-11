import { EARLY_ENEMIES } from '../../../src/game/cats/enemiesEarly'
import { describe, expect, it } from 'vitest'
import { CATS } from '../../../src/data/cats'
import {
  getAnimationPose,
  getAnimationState,
  getVisualProfile,
} from '../../../src/game/animation'

describe('getVisualProfile', () => {
  it('es determinista — el mismo Cat produce siempre el mismo VisualProfile', () => {
    const cat = CATS.find((candidate) => candidate.id === 'basic-cat')!

    expect(getVisualProfile(cat)).toEqual(getVisualProfile(cat))
  })

  it('produce parámetros distintos para los 4 tipos de gato del catálogo', () => {
    // specs/078: los rivales de las primeras etapas copian a propósito las estadísticas del gato al que relevan.
    const copies = new Set(EARLY_ENEMIES.map(({ id }) => id))
    const catalog = CATS.filter((cat) => !copies.has(cat.id))
    const profiles = catalog.map((cat) => getVisualProfile(cat))
    const serialized = profiles.map((profile) => JSON.stringify(profile))

    expect(new Set(serialized).size).toBe(catalog.length)
  })

  it('un gato con más hp produce un cuerpo más alto', () => {
    const tank = getVisualProfile(CATS.find((cat) => cat.id === 'tank-cat')!)
    const speed = getVisualProfile(CATS.find((cat) => cat.id === 'speed-cat')!)

    expect(tank.bodyHeight).toBeGreaterThan(speed.bodyHeight)
  })

  it('un gato más veloz produce un bob de idle más frecuente', () => {
    const speed = getVisualProfile(CATS.find((cat) => cat.id === 'speed-cat')!)
    const heavy = getVisualProfile(CATS.find((cat) => cat.id === 'heavy-cat')!)

    expect(speed.idleBobFrequencyHz).toBeGreaterThan(heavy.idleBobFrequencyHz)
  })

  it('bodyWidth reutiliza el width existente del gato (coincide con su hitbox de colisión)', () => {
    const cat = CATS.find((candidate) => candidate.id === 'heavy-cat')!

    expect(getVisualProfile(cat).bodyWidth).toBe(cat.width)
  })

  it('attackPulseDurationSeconds reutiliza attackIntervalSeconds sin transformarlo', () => {
    const cat = CATS.find((candidate) => candidate.id === 'speed-cat')!

    expect(getVisualProfile(cat).attackPulseDurationSeconds).toBe(cat.attackIntervalSeconds)
  })

  it('specs/010-evolucion-de-gatos: acepta stats efectivos evolucionados (no solo un Cat completo) y produce un perfil distinto al de la Forma Base', () => {
    const cat = CATS.find((candidate) => candidate.id === 'tank-cat')!
    const baseProfile = getVisualProfile(cat)

    const trueFormProfile = getVisualProfile({
      width: cat.width,
      hp: cat.hp * 2,
      speed: cat.speed,
      damage: cat.damage * 2,
      attackIntervalSeconds: cat.attackIntervalSeconds,
    })

    expect(trueFormProfile.bodyHeight).toBeGreaterThan(baseProfile.bodyHeight)
    expect(trueFormProfile.accentColor).not.toBe(baseProfile.accentColor)
  })
})

describe('getAnimationState', () => {
  it('mapea Moving a Idle', () => {
    expect(getAnimationState('Moving')).toBe('Idle')
  })

  it('mapea Engaged a Attacking', () => {
    expect(getAnimationState('Engaged')).toBe('Attacking')
  })
})

describe('getAnimationPose', () => {
  const profile = getVisualProfile(CATS.find((cat) => cat.id === 'basic-cat')!)

  it('en Idle nunca escala ni rota — solo desplaza verticalmente (bob)', () => {
    const pose = getAnimationPose('Idle', profile, 0.37, 0)

    expect(pose.scaleX).toBe(1)
    expect(pose.scaleY).toBe(1)
    expect(pose.rotationRadians).toBe(0)
  })

  it('en Attacking con cooldown recién reiniciado (inicio del ciclo) no hay pulso', () => {
    const pose = getAnimationPose('Attacking', profile, 0, profile.attackPulseDurationSeconds)

    expect(pose.scaleX).toBeCloseTo(1)
    expect(pose.scaleY).toBeCloseTo(1)
  })

  it('en Attacking a mitad de su ciclo de cooldown el pulso está en su punto máximo', () => {
    const pose = getAnimationPose('Attacking', profile, 0, profile.attackPulseDurationSeconds / 2)

    expect(pose.scaleX).toBeGreaterThan(1)
    expect(pose.scaleY).toBeLessThan(1)
    expect(pose.rotationRadians).toBeGreaterThan(0)
  })
})
