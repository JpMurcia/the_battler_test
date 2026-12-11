/**
 * specs/083-camara-y-mapa-de-batalla (US5). Profundidad de dibujo: cada unidad pisa el suelo un poco más arriba o más
 * abajo dentro de una franja del carril, en vez de todas en la misma línea. Es solo dibujo: el motor sigue en una
 * línea (alcances, choques y daño no cambian). Estable por unidad: sale de su `instanceId`.
 */

/** Alto de la franja en unidades de mundo (× escala visual = píxeles). El Gato Básico mide 18,5 de alto. */
export const DEPTH_BAND = 7

/** Capas del contenedor del mundo: fondo, bases, unidades (por profundidad) y efectos encima. */
export const Z_LANE = 0
export const Z_BASE = 10
export const Z_UNITS = 100
export const Z_EFFECTS = 5000

/** 0 = delante (sobre la línea de suelo) … 1 = al fondo de la franja. */
export function getUnitDepth(instanceId: string): number {
  // FNV-1a: reparto uniforme y estable para ids consecutivos ("u-1", "u-2", …).
  let hash = 0x811c9dc5
  for (let i = 0; i < instanceId.length; i += 1) {
    hash ^= instanceId.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return ((hash >>> 0) % 1000) / 999
}

/** Cuánto sube el pie respecto a la línea de suelo, en píxeles de mundo. */
export function getDepthLift(depth: number, visualScale: number): number {
  return depth * DEPTH_BAND * visualScale
}

/** Orden de dibujo: los de delante tapan a los de detrás. */
export function getDepthZIndex(depth: number): number {
  return Z_UNITS + Math.round((1 - depth) * 1000)
}
