/**
 * specs/050. Gatos dibujados por piezas SVG en un lienzo de 300×300, mirando a la derecha y con los pies en y=290.
 * Cada pieza lleva su punto de giro; el orden del arreglo es el de pintado. Todo el arte es propio.
 */
export type CatPartId = 'tail' | 'back' | 'legFar' | 'legNear' | 'body' | 'armFar' | 'item' | 'head' | 'armNear'

export interface CatPart {
  id: CatPartId
  pivot: { x: number; y: number }
  svg: string
  /** Solo la cabeza: cara de esfuerzo y ojos cerrados. */
  effort?: string
  blink?: string
}

export interface CatArt {
  id: string
  /** Pelaje: color principal, dentro de los límites del art bible. */
  fur: string
  /** specs/043. Cuerpo del enemigo; los gatos no lo llevan. */
  body?: 'biped' | 'quad' | 'crawl' | 'float' | 'wing'
  parts: CatPart[]
}

export const CAT_CANVAS = 300
export const CAT_FEET_Y = 290
export const LINE = '#0a0c14'
export const EDGE = `stroke="${LINE}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"`

/** Oscurece un color plano para la segunda tinta. */
export function shade(hex: string, factor = 0.76): string {
  return `#${[1, 3, 5].map((i) => Math.round(Number.parseInt(hex.slice(i, i + 2), 16) * factor).toString(16).padStart(2, '0')).join('')}`
}

let clipCount = 0
/** Figura con relleno plano, sombra recortada hacia atrás y abajo, y contorno. */
export function shape(d: string, fill: string, dx = 9, dy = -9): string {
  const clip = `cat-clip-${clipCount++}`
  return `<clipPath id="${clip}"><path d="${d}"/></clipPath><g clip-path="url(#${clip})"><path d="${d}" fill="${shade(fill)}"/><path d="${d}" fill="${fill}" transform="translate(${dx} ${dy})"/></g><path d="${d}" fill="none" ${EDGE}/>`
}
/** Figura pequeña, sin sombra. */
export const flat = (d: string, fill: string) => `<path d="${d}" fill="${fill}" ${EDGE}/>`
export const ink = (d: string, color = LINE, width = 6) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
export const fill = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`
export const oval = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`
/** Tubo con contorno (cola, pértiga, cadena). */
export const tube = (d: string, color: string, width: number) => ink(d, LINE, width + 17) + ink(d, color, width)
export const turn = (svg: string, degrees: number, x: number, y: number) => `<g transform="rotate(${degrees} ${x} ${y})">${svg}</g>`

type Eyes = 'round' | 'sleepy' | 'fierce' | 'happy'

const SKULL = 'M68 120C66 70 100 50 150 50C202 50 234 72 232 122C230 166 196 182 150 182C104 182 70 166 68 120Z'
const EAR_NEAR = 'M78 96L74 30Q77 14 92 20L140 58Z'
const EAR_FAR = 'M174 56L212 18Q225 12 228 28L226 94Z'
const EAR_TIPS = 'M78 96L74 30Q77 14 92 20L140 58M174 56L212 18Q225 12 228 28L226 94'
const EYES: Record<Eyes, string> = {
  round: fill(oval(148, 116, 12, 17), LINE) + fill(oval(206, 116, 10, 17), LINE) + fill(oval(152, 109, 4.5, 6), '#ffffff') + fill(oval(209, 109, 4, 6), '#ffffff'),
  sleepy: fill('M133 112H163Q162 130 148 131Q134 130 133 112Z', LINE) + fill('M194 112H219Q218 130 206 131Q195 130 194 112Z', LINE) + ink('M128 111H168M190 111H223', LINE, 7),
  fierce: fill('M130 106L166 116Q163 132 149 132Q133 130 130 106Z', '#f4e6b8') + fill('M222 106L191 116Q193 132 206 132Q220 130 222 106Z', '#f4e6b8') + fill(oval(152, 121, 6, 9), LINE) + fill(oval(206, 121, 6, 9), LINE) + ink('M126 100L168 113M226 100L189 113', LINE, 9),
  happy: ink('M132 122Q148 98 164 122M193 122Q206 98 219 122', LINE, 8),
}
const EFFORT_EYES = ink('M130 102L164 116L134 128M224 102L192 116L220 128', LINE, 9)
const BLINK_EYES = ink('M134 118Q148 126 162 118M194 118Q206 126 218 118', LINE, 7)

export interface CatSpec {
  id: string
  fur: string
  /** Hocico, barriga y punta de la cola. */
  pale: string
  eyes: Eyes
  mark?: 'stripes' | 'patch' | 'mask' | 'spots' | 'tuxedo'
  cloth: string
  trim: string
  /** Ancho del cuerpo respecto a lo normal. */
  girth?: number
  /** Detrás de las orejas / delante de la cara. */
  hatBack?: string
  hat?: string
  bib?: string
  back?: string
  backPivot?: { x: number; y: number }
  item: string
  /** Adelanta objeto, mano y brazo para no tapar la cara. */
  reach?: number
  /** El sombrero cubre el cráneo: las orejas se pintan encima. */
  earsOver?: boolean
  nearItem?: string
  tail?: string
  leg?: string
}

const mark = (kind: CatSpec['mark'], pale: string, dark: string): string => {
  if (kind === 'stripes') return ink('M150 56V78M124 58L132 80M178 58L172 78M76 108L98 114M78 136L100 136', dark, 10)
  if (kind === 'patch') return fill('M74 112Q72 58 138 54Q146 92 118 112Q94 132 74 112Z', dark)
  if (kind === 'spots') return fill(oval(98, 84, 15, 11) + oval(132, 66, 11, 8) + oval(88, 126, 9, 11), dark)
  if (kind === 'mask') return fill('M118 112Q130 84 162 98Q176 104 190 98Q222 86 229 112Q228 164 180 174Q122 166 118 112Z', pale)
  if (kind === 'tuxedo') return fill('M164 54Q184 92 224 104Q232 150 190 178Q120 180 118 148Q122 120 148 104Q166 92 164 54Z', pale)
  return ''
}

export function buildCat(s: CatSpec): CatArt {
  const dark = shade(s.fur, 0.6)
  const ears = shape(EAR_FAR, s.fur) + fill('M194 56L216 34L216 72Z', '#c47a72') + shape(EAR_NEAR, s.fur) + fill('M88 76L87 38L116 58Z', '#c47a72')
  const earsOver = fill(EAR_FAR, s.fur) + fill(EAR_NEAR, s.fur) + fill('M194 56L216 34L216 72Z', '#c47a72') + fill('M88 76L87 38L116 58Z', '#c47a72') + `<path d="${EAR_TIPS}" fill="none" ${EDGE}/>`
  const muzzle = fill(oval(186, 148, 34, 21), s.pale) + fill('M176 130H202Q202 141 189 145Q177 141 176 130Z', '#8f4748')
  const head = (eyes: string, mouth: string) =>
    (s.hatBack ?? '') + ears + shape(SKULL, s.fur) + mark(s.mark, s.pale, dark) + muzzle + eyes + mouth + (s.hat ?? '') + (s.earsOver ? earsOver : '')
  const calm = ink('M189 145V152M172 152Q180 162 189 152Q198 162 206 152', LINE, 5)
  const shout = flat('M168 154Q188 146 210 154Q208 176 188 176Q170 174 168 154Z', '#7a2f38')
  const girth = s.girth ?? 1
  const reach = s.reach ?? 0
  const ahead = (svg: string, dx: number) => (dx ? `<g transform="translate(${dx} 0)">${svg}</g>` : svg)
  const wide = (svg: string) => (girth === 1 ? svg : `<g transform="translate(150 0) scale(${girth} 1) translate(-150 0)">${svg}</g>`)
  const legX = 26 * girth
  const foot = (x: number) => shape(`M${x - 18} 240H${x + 16}V262Q${x + 34} 264 ${x + 34} 280Q${x + 32} 286 ${x + 22} 286H${x - 14}Q${x - 22} 284 ${x - 18} 266Z`, s.leg ?? s.fur)
  const shoulder = 40 * girth
  const tailPath = s.tail ?? 'M112 248Q58 262 50 214Q46 180 70 172'
  return {
    id: s.id,
    fur: s.fur,
    parts: [
      { id: 'tail', pivot: { x: 112, y: 248 }, svg: tube(tailPath, s.fur, 16) },
      { id: 'back', pivot: s.backPivot ?? { x: 150, y: 180 }, svg: s.back ?? '' },
      { id: 'legFar', pivot: { x: 150 + legX, y: 246 }, svg: foot(150 + legX) },
      { id: 'armFar', pivot: { x: 150 + shoulder, y: 196 }, svg: shape(`M${136 + shoulder} 186Q${164 + shoulder + reach / 2} 178 ${222 + reach} 212L${214 + reach} 234Q${150 + shoulder} 236 ${136 + shoulder} 186Z`, shade(s.fur, 0.86)) },
      { id: 'legNear', pivot: { x: 150 - legX, y: 246 }, svg: foot(150 - legX - 6) },
      { id: 'body', pivot: { x: 150, y: 262 }, svg: wide(shape('M112 172Q96 226 104 264Q150 276 196 264Q204 226 188 172Z', s.cloth)) + (s.bib ?? '') },
      { id: 'head', pivot: { x: 150, y: 176 }, svg: head(EYES[s.eyes], calm), effort: head(EFFORT_EYES, shout), blink: head(BLINK_EYES, calm) },
      { id: 'item', pivot: { x: 208 + reach, y: 222 }, svg: ahead(s.item + shape(oval(208, 222, 19, 17), s.fur, 5, -5), reach) },
      { id: 'armNear', pivot: { x: 150 - shoulder, y: 196 }, svg: (s.nearItem ?? '') + shape(`M${138 - shoulder} 190Q${150 - shoulder} 180 ${164 - shoulder} 190Q${172 - shoulder} 216 ${164 - shoulder} 238Q${146 - shoulder} 250 ${134 - shoulder} 236Q${128 - shoulder} 212 ${138 - shoulder} 190Z`, s.fur, 6, -6) },
    ],
  }
}

/** Polígono de estrella o rayos. */
export function rays(cx: number, cy: number, n: number, outer: number, inner: number): string {
  return `${Array.from({ length: n * 2 }, (_unused, i) => {
    const a = (i * Math.PI) / n
    const r = i % 2 ? inner : outer
    return `${i ? 'L' : 'M'}${(cx + r * Math.sin(a)).toFixed(1)} ${(cy - r * Math.cos(a)).toFixed(1)}`
  }).join('')}Z`
}

export const WOOD = '#7a5636'
export const STEEL = '#8d99a3'
