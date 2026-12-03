import type { AttackType } from '../../engine/types'
import { getCatGesture, type CatGesture } from './catGestures'
import type { EnemyBody } from './enemyKit'

/** specs/043 (FR-004, FR-006). Cada cuerpo enemigo avanza y golpea a su manera: pisa, repta, flota o vuela. */
export function getEnemyGesture(body: Exclude<EnemyBody, 'biped'>, seconds: number, walking: boolean, strike: number, reduced: boolean, type: AttackType = 'Single'): CatGesture {
  const gesture = getCatGesture('thrust', seconds, false, strike, reduced, type)
  const clock = reduced ? 0 : seconds
  const breath = Math.sin(clock * 2.4)
  const step = walking && !reduced ? 1 : 0
  const back = Math.min(0, strike)
  const hit = Math.max(0, strike)
  Object.assign(gesture, { armX: 0, armNear: 0, armFar: 0, legNear: 0, legFar: 0, item: 0, lean: 0 })
  if (body === 'quad') {
    // Galope: las patas delanteras y traseras van a destiempo.
    const run = clock * 11
    gesture.legNear = step * Math.sin(run) * 0.5 - hit * 0.35 + back * 0.2
    gesture.legFar = step * Math.sin(run + 0.9) * 0.5 - hit * 0.35 + back * 0.2
    gesture.armNear = step * Math.sin(run + 2.8) * 0.5 + hit * 0.4
    gesture.armFar = step * Math.sin(run + 3.7) * 0.5 + hit * 0.4
    gesture.rise = step * Math.abs(Math.sin(run / 2)) * 9
    gesture.lean = step * Math.sin(run) * 0.03 + back * 0.06 + hit * 0.06
    gesture.head += step * Math.sin(run + 1) * 0.05 + back * 0.22 + hit * 0.2
    gesture.dash = back * 16 + hit * 40
  }
  if (body === 'crawl') {
    const wave = clock * (walking ? 7 : 2)
    const size = reduced ? 0 : walking ? 0.16 : 0.06
    gesture.tail = Math.sin(wave) * size * 1.6
    gesture.back = Math.sin(wave + 1.6) * size
    gesture.armNear = Math.sin(wave + 1) * size * 2 - hit * 0.3
    gesture.armFar = Math.sin(wave + 3) * size * 2 - hit * 0.3
    gesture.lean = step * Math.sin(wave) * 0.05 + back * 0.14 + hit * 0.16
    gesture.head += step * Math.sin(wave + 2.4) * 0.08 + back * 0.16 + hit * 0.1
    gesture.dash = step * Math.sin(wave) * 5 + back * 14 + hit * 38
  }
  if (body === 'float') {
    gesture.rise = (reduced ? 14 : 18 + Math.sin(clock * 1.9) * 10) - back * 14 - hit * 10
    gesture.lean = step * 0.08 + Math.sin(clock * 1.3) * 0.03 + back * 0.14 + hit * 0.22
    gesture.legNear = breath * 0.06
    gesture.legFar = breath * -0.03
    gesture.armNear = breath * 0.08
    gesture.item = back * 0.4 + hit * 0.8
    gesture.dash = back * 16 + hit * 36
  }
  if (body === 'wing') {
    const flap = reduced ? 0 : Math.sin(clock * (walking ? 12 : 7))
    gesture.back = flap * 0.35 - back * 0.3
    gesture.armNear = flap * 0.42 - back * 0.4 - hit * 0.3
    gesture.rise = (reduced ? 22 : 24 - flap * 6) - back * 18 - hit * 16
    gesture.lean = step * 0.14 + back * 0.1 + hit * 0.28
    gesture.legNear = 0.3 * step - hit * 0.6
    gesture.legFar = 0.3 * step - hit * 0.5
    gesture.dash = back * 14 + hit * 40
  }
  return gesture
}
