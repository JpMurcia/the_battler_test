import { LINE, fill, flat, ink, oval, shade, shape, type CatArt, type CatPartId } from './catKit.ts'

/**
 * specs/043 (tanda 3). Enemigos por piezas con los mismos nombres que los gatos, pero otro reparto según el cuerpo:
 * - `quad`: armNear/armFar son las patas traseras, legNear/legFar las delanteras.
 * - `crawl`: tail y back son los anillos (o aletas) que ondulan.
 * - `float`: sin pasos; todo flota.
 * - `wing`: back es el ala lejana y armNear la cercana.
 */
export type EnemyBody = 'biped' | 'quad' | 'crawl' | 'float' | 'wing'
export type Face = 'neutral' | 'effort' | 'blink'
type Point = { x: number; y: number }

export interface EnemySpec {
  id: string
  fur: string
  body: EnemyBody
  head: (face: Face) => string
  parts: Partial<Record<Exclude<CatPartId, 'head'>, string>>
  pivots?: Partial<Record<CatPartId, Point>>
}

const ORDER: CatPartId[] = ['tail', 'back', 'legFar', 'armFar', 'legNear', 'body', 'head', 'item', 'armNear']
const at = (x: number, y: number): Point => ({ x, y })

const PIVOTS: Record<EnemyBody, Record<CatPartId, Point>> = {
  biped: { tail: at(112, 248), back: at(150, 180), legFar: at(176, 246), armFar: at(190, 196), legNear: at(124, 246), body: at(150, 262), head: at(150, 176), item: at(228, 222), armNear: at(110, 196) },
  quad: { tail: at(64, 190), back: at(130, 160), legFar: at(204, 216), armFar: at(98, 216), legNear: at(186, 222), body: at(140, 220), head: at(206, 160), item: at(250, 180), armNear: at(84, 216) },
  crawl: { tail: at(96, 256), back: at(140, 258), legFar: at(190, 260), armFar: at(180, 220), legNear: at(160, 260), body: at(150, 270), head: at(190, 170), item: at(220, 220), armNear: at(150, 220) },
  float: { tail: at(96, 200), back: at(150, 180), legFar: at(180, 236), armFar: at(200, 190), legNear: at(120, 236), body: at(150, 190), head: at(200, 140), item: at(232, 200), armNear: at(116, 190) },
  wing: { tail: at(92, 206), back: at(150, 168), legFar: at(170, 226), armFar: at(190, 200), legNear: at(140, 226), body: at(150, 190), head: at(190, 140), item: at(220, 220), armNear: at(134, 172) },
}

export function buildEnemy(spec: EnemySpec): CatArt {
  return {
    id: spec.id,
    fur: spec.fur,
    body: spec.body,
    parts: ORDER.map((id) => {
      const pivot = spec.pivots?.[id] ?? PIVOTS[spec.body][id]
      return id === 'head'
        ? { id, pivot, svg: spec.head('neutral'), effort: spec.head('effort'), blink: spec.head('blink') }
        : { id, pivot, svg: spec.parts[id] ?? '' }
    }),
  }
}

/** Ojo enemigo: pupila sobre claro y ceja inclinada hacia el morro. `side` −1 para el ojo del otro lado. */
export function eye(face: Face, x: number, y: number, r = 11, side = 1): string {
  if (face === 'effort') return ink(`M${x - 12 * side} ${y - 11}L${x + 10 * side} ${y}L${x - 12 * side} ${y + 10}`, LINE, 8)
  if (face === 'blink') return ink(`M${x - 11} ${y + 2}Q${x} ${y + 9} ${x + 11} ${y + 2}`, LINE, 7)
  return fill(oval(x, y, r, r), '#f4e6b8') + fill(oval(x + 2, y + 1, r * 0.52, r * 0.68), LINE) + ink(`M${x - 14 * side} ${y - 13}L${x + 12 * side} ${y - 5}`, LINE, 8)
}

/** Boca abierta solo al golpear. */
export function mouth(face: Face, x: number, y: number, w = 18): string {
  if (face !== 'effort') return ink(`M${x - w * 0.8} ${y + 3}Q${x} ${y - 5} ${x + w * 0.8} ${y + 3}`, LINE, 6)
  return flat(`M${x - w} ${y - 4}Q${x} ${y - 12} ${x + w} ${y - 4}Q${x + w} ${y + 20} ${x} ${y + 20}Q${x - w} ${y + 20} ${x - w} ${y - 4}Z`, '#7a2f38') + fill(`M${x - w * 0.7} ${y - 5}l5 10l5 -11ZM${x + w * 0.7} ${y - 5}l-5 10l-5 -11Z`, '#f2ead8')
}

export const fangs = (x: number, y: number, gap = 14) =>
  fill(`M${x - gap - 5} ${y}h10l-5 15ZM${x + gap - 5} ${y}h10l-5 15Z`, '#f2ead8') + ink(`M${x - gap - 5} ${y}l5 15l5 -15M${x + gap - 5} ${y}l5 15l5 -15`, LINE, 4)

/** Pata vertical con pie hacia delante, desde `top` hasta el suelo. */
export const paw = (x: number, color: string, top = 206, w = 17, foot = color) =>
  shape(`M${x - w} 264V${top + 10}Q${x - w} ${top - 8} ${x} ${top - 8}Q${x + w} ${top - 8} ${x + w} ${top + 10}V264Z`, color) +
  shape(`M${x - w - 3} 262H${x + w}Q${x + w + 18} 264 ${x + w + 18} 279Q${x + w + 14} 286 ${x + w + 6} 286H${x - w}Q${x - w - 8} 282 ${x - w - 3} 262Z`, foot, 4, -4)

export interface BipedSpec {
  fur: string
  cloth: string
  girth?: number
  bib?: string
  item?: string
  reach?: number
  nearItem?: string
  leg?: string
  tail?: string
  back?: string
}

/** Cuerpo erguido: piernas, torso y brazos. Más hombros que los gatos, para que la silueta no sea la misma. */
export function biped(s: BipedSpec): Pick<EnemySpec, 'parts' | 'pivots'> {
  const g = s.girth ?? 1
  const r = s.reach ?? 20
  const leg = s.leg ?? s.fur
  const sh = 44 * g
  return {
    parts: {
      tail: s.tail,
      back: s.back,
      legFar: paw(150 + 27 * g, shade(leg, 0.86), 236, 17),
      legNear: paw(150 - 30 * g, leg, 236, 18),
      armFar: shape(`M${132 + sh} 178Q${168 + sh + r / 2} 172 ${224 + r} 208L${214 + r} 238Q${148 + sh} 240 ${132 + sh} 178Z`, shade(s.fur, 0.86)),
      body: shape(`M${150 - 48 * g} 168Q${150 - 64 * g} 214 ${150 - 46 * g} 264Q150 278 ${150 + 46 * g} 264Q${150 + 62 * g} 214 ${150 + 46 * g} 168Z`, s.cloth) + (s.bib ?? ''),
      item: `<g transform="translate(${r} 0)">${(s.item ?? '') + shape(oval(208, 222, 22, 20), s.fur, 5, -5)}</g>`,
      armNear: (s.nearItem ?? '') + shape(`M${134 - sh} 184Q${150 - sh} 172 ${168 - sh} 186Q${178 - sh} 216 ${166 - sh} 242Q${146 - sh} 256 ${130 - sh} 240Q${122 - sh} 210 ${134 - sh} 184Z`, s.fur, 6, -6),
    },
    pivots: { legFar: at(150 + 27 * g, 246), legNear: at(150 - 30 * g, 246), armFar: at(150 + sh, 194), armNear: at(150 - sh, 194), item: at(208 + r, 222) },
  }
}

/** Ala extendida desde (x, y) hacia atrás y arriba. */
export const wing = (x: number, y: number, color: string, size = 1) =>
  `<g transform="translate(${x} ${y}) scale(${size})">${shape('M0 0Q-18 -66 -92 -100Q-84 -76 -104 -66Q-88 -50 -100 -36Q-78 -28 -80 -12Q-58 -8 -52 10Q-24 16 0 0Z', color)}${ink('M-70 -62L-34 -24M-64 -30L-30 -8', shade(color, 0.6), 6)}</g>`
