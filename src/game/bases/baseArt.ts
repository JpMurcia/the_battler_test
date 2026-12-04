import { fill, ink, LINE, oval, shape } from '../cats/catKit'

/**
 * specs/056-torres-de-batalla. Bases cartoon dibujadas por piezas SVG con el mismo kit que los gatos (specs/050):
 * contorno `LINE`, color plano y sombra lateral plana, sin degradados ni brillos (art bible, «Bases»).
 * Lienzo de 230×350 (5 × el tamaño en el mundo, 46×70), suelo en y = 350, mirando a la derecha (hacia el carril).
 * La base enemiga se dibuja igual de cara al carril; quien la monta la refleja. Todo el arte es propio.
 */

export type BaseRole = 'ally' | 'enemy'
export type BasePiece = 'body' | 'cracks1' | 'cracks2' | 'cannon'

export const BASE_PIECES: readonly BasePiece[] = ['body', 'cracks1', 'cracks2', 'cannon']
export const BASE_CANVAS = { width: 230, height: 350 } as const

/** Geometría compartida por el render y la hoja de diseño, en coordenadas del lienzo. */
export const BASE_GEOMETRY = {
  /** Punto de giro y retroceso del cañón (su soporte). */
  cannonPivot: { x: 156, y: 204 },
  /** Centro de la boca: ahí va el indicador de carga y sale el fogonazo. */
  muzzle: { x: 204, y: 198 },
  chargeRadius: 21,
  /** Cúpula del escudo del jefe: media elipse apoyada en el suelo. */
  shield: { cx: 115, cy: 350, rx: 124, ry: 338 },
  /** Chimenea del humo. */
  smoke: { x: 72, y: 40 },
  /** Barra de vida, sobre la base. */
  hpBar: { x: 20, y: -26, width: 190, height: 18 },
} as const

interface Palette {
  stone: string
  joint: string
  roof: string
  inner: string
  window: string
  door: string
  platform: string
  metal: string
  ring: string
  bracket: string
}

const PALETTE: Record<BaseRole, Palette> = {
  ally: {
    stone: '#f2e8d6',
    joint: '#cdbd9f',
    roof: '#3f7a9c',
    inner: '#e8a4bc',
    window: '#ffd982',
    door: '#7a5236',
    platform: '#948c7e',
    metal: '#5a6b80',
    ring: '#7f92a8',
    bracket: '#4a525c',
  },
  enemy: {
    stone: '#a59a9c',
    joint: '#7e7476',
    roof: '#8a3340',
    inner: '#5c1f28',
    window: '#ffb347',
    door: '#3a2a30',
    platform: '#5e5458',
    metal: '#5c4f54',
    ring: '#7d6c72',
    bracket: '#3e3438',
  },
}

const PLATFORM = 'M10 350V330Q10 318 22 318H208Q220 318 220 330V350Z'

function allyBody(p: Palette): string {
  const tower = 'M56 320L62 150H158L164 320Z'
  const dome = 'M38 156Q38 72 110 66Q182 72 182 156Z'
  return [
    shape(PLATFORM, p.platform),
    shape(tower, p.stone),
    ink('M66 280H156M64 238H158M64 196H156M92 280V320M128 238V280M96 196V238M136 156V196', p.joint, 5),
    shape('M92 320V286Q110 266 128 286V320Z', p.door),
    ink('M110 272V320', LINE, 4),
    // Orejas detrás de la cúpula: la silueta de gato que se lee sin color (FR-003).
    shape('M50 118L40 28Q42 16 54 22L104 76Z', p.roof),
    shape('M170 118L180 28Q178 16 166 22L116 76Z', p.roof),
    fill('M56 96L50 42L88 78Z', p.inner),
    fill('M164 96L170 42L132 78Z', p.inner),
    shape(dome, p.roof),
    ink('M40 150Q110 136 180 150', LINE, 7),
    // Ventanas-ojo iluminadas y una nariz: la cúpula es una cabeza de gato.
    shape(oval(84, 116, 13, 17), p.window, 0, 0),
    shape(oval(136, 116, 13, 17), p.window, 0, 0),
    fill(oval(86, 118, 4, 9), LINE),
    fill(oval(138, 118, 4, 9), LINE),
    fill('M104 134H116L110 142Z', LINE),
    // Banderín en la punta.
    ink('M110 66V30', LINE, 6),
    shape('M112 30L142 40L112 50Z', '#e2573f', 0, 0),
  ].join('')
}

function enemyBody(p: Palette): string {
  const tower = 'M48 320L58 158H162L172 320Z'
  const roof = 'M40 166L50 100L72 132L90 64L110 118L130 64L148 132L170 100L180 166Z'
  return [
    shape(PLATFORM, p.platform),
    shape(tower, p.stone),
    ink('M58 284H162M56 244H164M58 204H162M84 284V320M134 244V284M100 204V244M140 166V204', p.joint, 5),
    // Boca con colmillos en lugar de puerta.
    shape('M84 320V280Q110 256 136 280V320Z', p.door),
    fill('M90 282L98 300L104 280ZM116 280L122 300L130 282Z', '#f2ead8'),
    ink('M90 282L98 300L104 280M116 280L122 300L130 282', LINE, 4),
    shape(roof, p.roof),
    fill('M56 160L62 124L74 142L90 98L104 132', p.inner),
    // Ventanas rasgadas con ceño: una mirada amenazante, en color plano (sin resplandor).
    shape('M70 190L102 200L98 214L74 210Z', p.window, 0, 0),
    shape('M150 190L118 200L122 214L146 210Z', p.window, 0, 0),
    ink('M66 182L104 194M154 182L116 194', LINE, 7),
  ].join('')
}

function cracks(stage: 1 | 2): string {
  if (stage === 1) return ink('M70 228L84 242L78 258L92 272', LINE, 5)
  return ink('M146 166L134 184L146 196L136 214M62 292L76 302L70 316M152 258L140 274L148 286', LINE, 5)
}

function cannon(p: Palette): string {
  const { muzzle } = BASE_GEOMETRY
  return [
    shape('M140 170H170V238H140Z', p.bracket, 0, 0),
    fill(oval(155, 186, 5, 5), LINE),
    fill(oval(155, 222, 5, 5), LINE),
    shape(`M162 ${muzzle.y - 24}L182 ${muzzle.y - 28}V${muzzle.y + 28}L162 ${muzzle.y + 24}Z`, p.metal),
    shape(`M190 ${muzzle.y - 34}H${muzzle.x + 12}Q${muzzle.x + 24} ${muzzle.y - 34} ${muzzle.x + 24} ${muzzle.y - 22}V${muzzle.y + 22}Q${muzzle.x + 24} ${muzzle.y + 34} ${muzzle.x + 12} ${muzzle.y + 34}H190Q178 ${muzzle.y + 34} 178 ${muzzle.y + 22}V${muzzle.y - 22}Q178 ${muzzle.y - 34} 190 ${muzzle.y - 34}Z`, p.ring, 0, 0),
    // Boca: hueco oscuro donde se pinta la carga.
    fill(oval(muzzle.x, muzzle.y, BASE_GEOMETRY.chargeRadius, BASE_GEOMETRY.chargeRadius), LINE),
  ].join('')
}

/** SVG de cada pieza de la base de un rol. */
export function baseArt(role: BaseRole): Record<BasePiece, string> {
  const p = PALETTE[role]
  return {
    body: role === 'ally' ? allyBody(p) : enemyBody(p),
    cracks1: cracks(1),
    cracks2: cracks(2),
    cannon: cannon(p),
  }
}

/** Documento SVG completo de una pieza (o varias superpuestas), para rasterizar o para la hoja. */
export function baseSvgDocument(inner: string, width: number, height: number, pad = 40): string {
  const view = `${-pad} ${-pad - 40} ${BASE_CANVAS.width + pad * 2} ${BASE_CANVAS.height + pad * 2 + 40}`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${view}">${inner}</svg>`
}
