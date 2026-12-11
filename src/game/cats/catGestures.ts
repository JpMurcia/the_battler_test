import type { AttackType } from '../../engine/types'

/** specs/050. Gestos de los gatos como giros (radianes) y desplazamientos (unidades del lienzo de 300). Funciones puras. */
export type CatAttackKind = 'swing' | 'thrust' | 'lance' | 'throw' | 'cast' | 'chain'

export const CAT_ATTACK: Record<string, CatAttackKind> = {
  'basic-cat': 'swing',
  'tank-cat': 'thrust',
  'speed-cat': 'throw',
  'heavy-cat': 'thrust',
  'solar-cat': 'cast',
  'armored-cat': 'swing',
  'frost-cat': 'cast',
  'weaken-cat': 'cast',
  'slow-cat': 'chain',
  'zombie-ward-cat': 'cast',
  'triple-strike-cat': 'thrust',
  'lucky-cat': 'throw',
  'cat-recluta': 'lance',
  'cat-yunque': 'thrust',
  'cat-sigiloso': 'thrust',
  'cat-cuchilla': 'swing',
  'cat-forzudo': 'thrust',
  'cat-verdoso': 'throw',
  'cat-deidad': 'cast',
  'cat-cornamenta': 'lance',
  'cat-migratorio': 'cast',
  'cat-centinela': 'thrust',
  'cat-anfibio': 'lance',
  'cat-escamado': 'swing',
  'cat-coloso': 'swing',
  'cat-veterano': 'swing',
  'cat-garrochista': 'lance',
  'massive-strike-cat': 'swing',
  'zombie-hunter-cat': 'lance',
  'metal-hunter-cat': 'swing',
  'shield-cat': 'thrust',
  'summoner-cat': 'cast',
  'strengthen-cat': 'thrust',
  'dodge-cat': 'thrust',
  'survivor-cat': 'lance',
  'knockback-cat': 'thrust',
  'wallet-cat': 'throw',
  'anchor-cat': 'swing',
  'seed-cat-basic': 'lance',
  'seed-cat-wall': 'thrust',
  'seed-cat-ranged': 'thrust',
  'seed-cat-titan': 'swing',
  'legend-cat-eclipse': 'cast',
  'legend-cat-supreme': 'swing',
  'collab-cat-voidwalker': 'lance',
  'collab-cat-star-idol': 'cast',
  'enemy-merodeador': 'thrust',
  'enemy-escudero': 'thrust',
  'enemy-turba': 'lance',
  'enemy-behemot-gris': 'thrust',
  'enemy-carmesi': 'swing',
  'enemy-boxeador': 'thrust',
  'enemy-instructor-feroz': 'cast',
  'enemy-la-mascara': 'cast',
  // specs/078
  'enemy-chucho': 'swing',
  'enemy-lagarto-solar': 'cast',
  'enemy-armadillo': 'thrust',
  // specs/075
  'enemy-rata-corsaria': 'thrust',
  'enemy-capitan-ancla': 'swing',
  'enemy-calabazon': 'thrust',
  'enemy-calabacita': 'thrust',
}

export interface CatGesture {
  lean: number
  head: number
  headY: number
  tail: number
  back: number
  legNear: number
  legFar: number
  armNear: number
  armFar: number
  armX: number
  item: number
  itemX: number
  itemY: number
  /** Altura y avance de todo el cuerpo, en unidades del lienzo. */
  rise: number
  dash: number
  face: 'neutral' | 'effort' | 'blink'
}

const BLINK_EVERY_SECONDS = 3.4
const BLINK_SECONDS = 0.13
const WALK_RADIANS_PER_SECOND = 9

/**
 * Fuerza del golpe según lo que falta para el próximo: −1 preparación, 1 impacto, 0 reposo. El motor daña justo cuando
 * la espera llega a 0 y vuelve a empezar, así que el máximo cae en ese instante.
 *
 * specs/043: el crítico se prepara más tiempo y el múltiple repite tantos golpes visibles como da la unidad. El motor
 * los aplica todos a la vez, así que el primero coincide con el daño y los demás lo siguen.
 */
export function getStrike(cooldownRemaining: number, intervalSeconds: number, type: AttackType = 'Single', hits = 1): number {
  const interval = Math.max(0.1, intervalSeconds)
  const remaining = Math.min(interval, Math.max(0, cooldownRemaining))
  const windup = type === 'Critical' ? Math.min(0.6, interval * 0.55) : Math.min(0.34, interval * 0.4)
  const hit = windup * 0.3
  const recovery = Math.min(0.3, interval * 0.35)
  const elapsed = interval - remaining
  if (type === 'MultiHit' && hits > 1) {
    const span = Math.min(0.2 * hits, interval - windup)
    if (elapsed < span) return Math.abs(Math.cos((elapsed / span) * (hits - 0.5) * Math.PI))
  }
  if (remaining <= hit) return 1 - 2 * (remaining / hit)
  if (remaining <= windup) return -(windup - remaining) / (windup - hit)
  if (elapsed < recovery) return 1 - elapsed / recovery
  return 0
}

export function getCatGesture(kind: CatAttackKind, seconds: number, walking: boolean, strike: number, reduced: boolean, type: AttackType = 'Single'): CatGesture {
  const clock = reduced ? 0 : seconds
  const breath = reduced ? 0 : Math.sin(clock * 2.4)
  const step = walking && !reduced ? Math.sin(clock * WALK_RADIANS_PER_SECOND) : 0
  const back = Math.min(0, strike)
  const hit = Math.max(0, strike)
  const blinking = !reduced && clock % BLINK_EVERY_SECONDS > BLINK_EVERY_SECONDS - BLINK_SECONDS
  const gesture: CatGesture = {
    lean: step * 0.03 + back * 0.1 + hit * 0.14,
    head: breath * 0.015 - step * 0.03 + hit * 0.06,
    headY: breath * 1.6,
    tail: Math.sin(clock * (walking ? 6 : 1.8)) * 0.1,
    back: step * 0.05,
    legNear: step * 0.42 - hit * 0.12,
    legFar: -step * 0.42 + hit * 0.12,
    armNear: -step * 0.3 + back * 0.2 - hit * 0.3,
    armFar: step * 0.08,
    armX: 0,
    item: breath * 0.02,
    itemX: 0,
    itemY: 0,
    rise: 0,
    dash: 0,
    face: strike > 0.05 || strike < -0.5 ? 'effort' : blinking ? 'blink' : 'neutral',
  }
  if (kind === 'swing') gesture.armFar += back * 0.7 + hit * 0.55
  if (kind === 'swing') gesture.item += back * 0.35 + hit * 0.6
  if (kind === 'thrust') gesture.armX += back * 16 + hit * 34
  // El asta baja hacia delante al clavarse.
  if (kind === 'lance') {
    gesture.armX += back * 14 + hit * 22
    gesture.armFar -= hit * 0.15
    gesture.item += back * 0.15 + hit * 0.85
  }
  if (kind === 'throw') {
    gesture.armFar += back * 0.5 - hit * 0.25
    gesture.armX += hit * 46
    gesture.item += hit * 0.5
  }
  if (kind === 'cast') {
    gesture.itemY += back * 22
    gesture.item += back * 0.12 + hit * 0.42
    gesture.armX += hit * 12
  }
  if (kind === 'chain') {
    // La bola pasa por encima y cae delante.
    gesture.back -= back * 0.25
    gesture.back += hit * 2.95
    gesture.armFar += hit * 0.25
  }
  // specs/043: cada tipo de ataque añade su acento al gesto de la unidad.
  if (type === 'Area') {
    // Barrido amplio de todo el cuerpo.
    gesture.lean += back * 0.1 + hit * 0.16
    gesture.armFar += back * 0.3
    gesture.armX += hit * 14
    gesture.armNear -= hit * 0.7
  }
  if (type === 'LongRange') {
    // Apunta quieto y el disparo lo empuja hacia atrás.
    gesture.lean -= hit * 0.3
    gesture.armX += back * -6 - hit * 12
    gesture.legNear += hit * 0.2
  }
  if (type === 'Critical') {
    gesture.lean += back * 0.14 + hit * 0.1
    gesture.armX += hit * 18
  }
  return gesture
}
