/** specs/064. Geometría del Mundo Felino, la misma del mockup aprobado. Funciones puras. */

export type Pt = readonly [number, number]
export type Orientation = 'land' | 'port'

/** Generador pseudoaleatorio con semilla: el dibujo es siempre el mismo. */
export function rng(seed: number): () => number {
  let s = seed
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const f = (n: number) => n.toFixed(1)

/** Curva suave (Catmull-Rom) por los puntos; cerrada para las manchas de tierra. */
export function smoothPath(points: readonly Pt[], closed: boolean): string {
  const n = points.length
  if (n === 0) return ''
  if (n === 1) return `M${f(points[0][0])} ${f(points[0][1])}`
  const p = (i: number) => points[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))]
  let d = `M${f(p(0)[0])} ${f(p(0)[1])}`
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]
    d += ` C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`
  }
  return d + (closed ? 'Z' : '')
}

/** Mancha orgánica alrededor de un centro. */
export function blobPath(cx: number, cy: number, r: number, seed: number, points = 11): string {
  const rand = rng(seed)
  const pts: Pt[] = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2
    const rr = r * (0.82 + rand() * 0.3)
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86]
  })
  return smoothPath(pts, true)
}

export interface WorldLayout {
  w: number
  h: number
  r: number
  places: Pt[]
  islands: Pt[]
}

/** Distribución del mundo: seis lugares, tres islas de evento. */
export const WORLD_LAYOUT: Record<Orientation, WorldLayout> = {
  land: { w: 1000, h: 470, r: 118, places: [[130, 335], [290, 235], [450, 345], [565, 200], [748, 305], [872, 200]], islands: [[48, 150], [400, 100], [972, 345]] },
  port: { w: 462, h: 1000, r: 122, places: [[125, 845], [335, 725], [125, 600], [335, 475], [125, 350], [325, 235]], islands: [[405, 905], [40, 470], [420, 345]] },
}

/** Centro de un lugar; si una región tiene más de seis tramos, los de más se reparten sobre los mismos sitios. */
export const placePoint = (orient: Orientation, order: number): Pt => WORLD_LAYOUT[orient].places[order % WORLD_LAYOUT[orient].places.length]

export const PLACE_VIEW: Record<Orientation, { w: number; h: number; horizon: number }> = {
  land: { w: 1000, h: 470, horizon: 250 },
  port: { w: 462, h: 1000, horizon: 420 },
}

/** Paradas del camino de un lugar (hasta 8), en zigzag. */
export function stopPoints(orient: Orientation, count: number): Pt[] {
  return Array.from({ length: count }, (_, i): Pt => (orient === 'land' ? [60 + i * 80, i % 2 ? 300 : 372] : [i % 2 ? 235 : 75, 600 - i * 46]))
}
