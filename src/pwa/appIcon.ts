import { buildCat, fill, rays, type CatSpec } from '../game/cats/catKit.ts'

/**
 * specs/057 (FR-005, research R4). Icono de la app: la cabeza de un gato atigrado sonriente, dibujada con el mismo kit
 * de piezas que las unidades (contorno de tinta y color plano), dentro de un aro dorado sobre el azul de Citadel Gold.
 * Arte propio, aprobado por el usuario el 2026-12-04 (opción B de `docs/design/app-icon-sheet.html`).
 * `scripts/build-icons.ts` rasteriza estas cadenas a los PNG de `public/icons/`.
 */

export const ICON_BACKGROUND = '#14233f'
const DISK = '#223a64'
const GOLD = '#f5d061'
const INK = '#0a0c14'
const STAR = '#fbf6e8'

/**
 * `rounded`: icono general y pestaña (esquinas transparentes).
 * `square`: iPhone (opaco; iOS redondea por su cuenta).
 * `maskable`: Android recorta con su máscara; todo el dibujo cabe en el círculo central del 80 %.
 */
export type IconKind = 'rounded' | 'square' | 'maskable'

/** Solo se usa la cabeza: el cuerpo, la ropa y el objeto no se pintan. */
const TABBY: CatSpec = { id: 'app-icon', fur: '#d9893a', pale: '#f6e2bc', eyes: 'happy', mark: 'stripes', cloth: '#000000', trim: '#000000', item: '' }

/** Cabeza del gato en su lienzo de 300 (centro aproximado en 150, 100). */
function catHead(): string {
  return buildCat(TABBY).parts.find((part) => part.id === 'head')?.svg ?? ''
}

interface Layout {
  ring: { cx: number; cy: number; r: number }
  head: { cx: number; cy: number; scale: number }
  stars: boolean
}

const LAYOUT: Record<IconKind, Layout> = {
  rounded: { ring: { cx: 256, cy: 270, r: 192 }, head: { cx: 256, cy: 266, scale: 1.95 }, stars: true },
  square: { ring: { cx: 256, cy: 270, r: 192 }, head: { cx: 256, cy: 266, scale: 1.95 }, stars: true },
  maskable: { ring: { cx: 256, cy: 258, r: 168 }, head: { cx: 256, cy: 256, scale: 1.58 }, stars: false },
}

/** Contenido del icono en un lienzo de 512×512. */
export function appIconInner(kind: IconKind = 'rounded'): string {
  const { ring, head, stars } = LAYOUT[kind]
  const background =
    kind === 'rounded' ? `<rect width="512" height="512" rx="112" fill="${ICON_BACKGROUND}"/>` : `<rect width="512" height="512" fill="${ICON_BACKGROUND}"/>`
  const sparkle = stars ? fill(rays(92, 98, 4, 22, 7) + rays(424, 84, 4, 16, 5) + rays(446, 176, 4, 11, 4), STAR) : ''
  const disk =
    `<circle cx="${ring.cx}" cy="${ring.cy}" r="${ring.r}" fill="${DISK}"/>` +
    `<circle cx="${ring.cx}" cy="${ring.cy}" r="${ring.r}" fill="none" stroke="${INK}" stroke-width="40"/>` +
    `<circle cx="${ring.cx}" cy="${ring.cy}" r="${ring.r}" fill="none" stroke="${GOLD}" stroke-width="24"/>`
  const x = head.cx - 150 * head.scale
  const y = head.cy - 100 * head.scale
  return `${background}${sparkle}${disk}<g transform="translate(${x} ${y}) scale(${head.scale})">${catHead()}</g>`
}

/** Documento SVG completo al tamaño pedido. */
export function appIconSvg(kind: IconKind = 'rounded', size = 512): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">${appIconInner(kind)}</svg>`
}
