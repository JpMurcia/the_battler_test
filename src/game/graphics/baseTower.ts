import type { Graphics } from 'pixi.js'
import { BASE_GEOMETRY, type BaseRole } from '../bases/baseArt'
import { TEAM_INFO_COLOR } from './teamColors'

/**
 * specs/056-torres-de-batalla. Partes de la base que cambian durante la batalla, en `Graphics` y en coordenadas del
 * lienzo de la base (230×350): barra de vida, anillo de carga, fogonazo, humo y escudo. La torre y el cañón son
 * texturas (`bases/baseTextures.ts`). Sustituye al dibujo neón de specs/021: solo la información lleva color de
 * equipo, y nada lleva degradado (FR-001, FR-009, FR-010).
 */

/** Tamaño de la base en unidades de mundo (no cambia: specs/045 la escala igual que antes). */
export const BASE_TOWER_WIDTH = 46
export const BASE_TOWER_HEIGHT = 70
/** Del lienzo de la base (230 de ancho) a unidades de mundo. */
export const BASE_CANVAS_TO_WORLD = BASE_TOWER_WIDTH / 230

const LINE = 0x0a0c14
const TRACK = 0x0b1220
const SHIELD = 0x8fc4ff
const FLASH = 0xffe08a
const SMOKE = 0x9a98a2

export const TEAM_OF_ROLE: Record<BaseRole, 'Player' | 'Enemy'> = { ally: 'Player', enemy: 'Enemy' }

/** Fracción de HP `[0,1]`, con las mismas reglas de recorte que el resto del HUD (playerBase/enemyBase). */
export function getHpFraction(hp: number, maxHp: number): number {
  if (maxHp <= 0) return 0
  return Math.min(1, Math.max(0, hp / maxHp))
}

/** Ancho en píxeles de relleno de la barra de HP para una fracción dada — usado tanto al dibujar como en tests. */
export function getHpBarFillWidth(hpFraction: number, barWidth: number): number {
  return barWidth * Math.min(1, Math.max(0, hpFraction))
}

/** FR-009: pista oscura, relleno plano del color de equipo y contorno de tinta. Redibujar solo si cambia la fracción. */
export function drawBaseHpBar(g: Graphics, role: BaseRole, hpFraction: number): void {
  const { x, y, width, height } = BASE_GEOMETRY.hpBar
  const radius = height / 2
  g.clear()
  g.roundRect(x, y, width, height, radius).fill({ color: TRACK, alpha: 0.85 })
  const fill = getHpBarFillWidth(hpFraction, width)
  if (fill > 1) g.roundRect(x, y, Math.max(fill, height), height, radius).fill(TEAM_INFO_COLOR[TEAM_OF_ROLE[role]])
  g.roundRect(x, y, width, height, radius).stroke({ width: 4, color: LINE })
}

/** Paso de redibujo del anillo de carga: 50 pasos, sin redibujar por fotograma. */
export const CHARGE_STEPS = 50

/** FR-004: arco que se llena en la boca del cañón aliado; lleno y con centro sólido cuando está listo. */
export function drawCannonCharge(g: Graphics, charge: number): void {
  const { muzzle, chargeRadius } = BASE_GEOMETRY
  const color = TEAM_INFO_COLOR.Player
  const radius = chargeRadius - 6
  g.clear()
  if (charge >= 1) {
    g.circle(muzzle.x, muzzle.y, radius).stroke({ width: 7, color })
    g.circle(muzzle.x, muzzle.y, chargeRadius - 12).fill(color)
    return
  }
  if (charge <= 0) return
  const start = -Math.PI / 2
  g.moveTo(muzzle.x, muzzle.y - radius)
    .arc(muzzle.x, muzzle.y, radius, start, start + charge * Math.PI * 2)
    .stroke({ width: 5, color, cap: 'round' })
}

/** Fogonazo: estrella plana con contorno, centrada en el origen (se coloca delante de la boca). */
export function drawMuzzleFlash(g: Graphics): void {
  const points: number[] = []
  for (let i = 0; i < 16; i++) {
    const r = i % 2 ? 20 : 52
    const a = (i / 16) * Math.PI * 2
    points.push(r * Math.cos(a), r * Math.sin(a) * 0.8)
  }
  g.clear()
  g.poly(points).fill(FLASH).poly(points).stroke({ width: 6, color: LINE, join: 'round' })
}

/** Bocanada de humo de radio 10; se escala y se mueve por fotograma. */
export function drawSmokePuff(g: Graphics): void {
  g.clear()
  g.circle(0, 0, 10).fill(SMOKE)
}

/** FR-010: cúpula translúcida de información sobre la base enemiga. */
export function drawShieldDome(g: Graphics): void {
  const { cx, cy, rx, ry } = BASE_GEOMETRY.shield
  g.clear()
  g.poly(domePoints(cx, cy, rx, ry)).fill({ color: SHIELD, alpha: 0.22 })
  g.poly(domePoints(cx, cy, rx, ry), false).stroke({ width: 8, color: SHIELD })
  g.poly(domePoints(cx, cy, rx * 0.8, ry * 0.86), false).stroke({ width: 3, color: SHIELD, alpha: 0.6 })
}

/** Media elipse superior apoyada en el suelo, como lista de puntos. */
export function domePoints(cx: number, cy: number, rx: number, ry: number, segments = 32): number[] {
  const points: number[] = []
  for (let i = 0; i <= segments; i++) {
    const a = Math.PI + (i / segments) * Math.PI
    points.push(cx + rx * Math.cos(a), cy + ry * Math.sin(a))
  }
  return points
}
