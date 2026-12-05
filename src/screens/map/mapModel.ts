import type { BackdropId } from '../../game/lobby/backdrops'

export interface Point {
  x: number
  y: number
}

const MIN_DX = 58
const MIN_DY = 68
/** Dos nodos comparten fila o columna si difieren menos de este porcentaje. */
const SAME_LINE = 4

/** Tamaño mínimo del lienzo para que dos nodos (44 px) nunca se toquen; si no cabe, el mapa se desplaza en su marco. */
export function getMapCanvasSize(points: Point[]): { width: number; height: number } {
  let width = 260
  let height = 220
  points.forEach((a, i) =>
    points.slice(i + 1).forEach((b) => {
      const dx = Math.abs(a.x - b.x)
      const dy = Math.abs(a.y - b.y)
      if (dy < SAME_LINE && dx > 0) width = Math.max(width, (MIN_DX / dx) * 100)
      else if (dx < SAME_LINE && dy > 0) height = Math.max(height, (MIN_DY / dy) * 100)
    }),
  )
  return { width: Math.ceil(width), height: Math.ceil(height) }
}

export const toPath = (points: Point[]): string => points.map(({ x, y }, i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')

const REGION_BACKDROPS: Record<string, BackdropId> = {
  'imperio-de-los-gatos': 'ciudadela',
  'imperio-de-los-gatos-cap1': 'marcas',
  // specs/060: el Capítulo 2 vuelve a la ciudadela (de noche con el tema por defecto).
  'imperio-de-los-gatos-cap2': 'ciudadela',
  // specs/063: el Capítulo 3 vuelve a las marcas.
  'imperio-de-los-gatos-cap3': 'marcas',
  // specs/072: el verano vuelve a la ciudadela.
  'imperio-de-los-gatos-cap4': 'ciudadela',
  // specs/075: el Archipiélago se juega en el cielo de las islas.
  'archipielago-de-verano': 'cielo',
}

/** Fondo de cada saga; los eventos se juegan en las islas. */
export const regionBackdrop = (region: string | undefined): BackdropId => REGION_BACKDROPS[region ?? ''] ?? 'cielo'
