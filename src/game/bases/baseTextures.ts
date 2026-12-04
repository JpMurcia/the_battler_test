import { Texture } from 'pixi.js'
import { BASE_PIECES, baseArt, baseSvgDocument, type BasePiece, type BaseRole } from './baseArt'

/**
 * specs/056-torres-de-batalla. Rasteriza cada pieza SVG de la base a una textura (mismo método que `catTextures.ts`),
 * una sola vez por rol. Cada textura cubre el lienzo con su margen: `BASE_TEXTURE_ORIGIN` es su esquina superior izquierda.
 */

/** Píxeles por unidad del lienzo: la base mide hasta ≈ 315 px de alto en pantalla (escala 6 × 0,75). */
export const BASE_TEXTURE_SCALE = 2
const PAD = 40
/** Esquina superior izquierda de cada textura, en unidades del lienzo (coincide con `baseSvgDocument`). */
export const BASE_TEXTURE_ORIGIN = { x: -PAD, y: -PAD - 40 } as const
const VIEW_WIDTH = 230 + PAD * 2
const VIEW_HEIGHT = 350 + PAD * 2 + 40

export type BaseTextures = Record<BasePiece, Texture>

function rasterize(inner: string): Promise<Texture> {
  return new Promise((resolve, reject) => {
    const width = VIEW_WIDTH * BASE_TEXTURE_SCALE
    const height = VIEW_HEIGHT * BASE_TEXTURE_SCALE
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const pen = canvas.getContext('2d')
      if (!pen) {
        reject(new Error('[specs/056] sin lienzo 2D'))
        return
      }
      pen.drawImage(image, 0, 0, width, height)
      const texture = Texture.from(canvas)
      texture.source.scaleMode = 'linear'
      texture.source.mipmapFilter = 'nearest'
      texture.source.autoGenerateMipmaps = true
      texture.source.updateMipmaps()
      resolve(texture)
    }
    image.onerror = () => reject(new Error('[specs/056] no se pudo rasterizar la base'))
    image.src = `data:image/svg+xml,${encodeURIComponent(baseSvgDocument(inner, width, height, PAD))}`
  })
}

const pending = new Map<BaseRole, Promise<BaseTextures>>()
const ready = new Map<BaseRole, BaseTextures>()

/** Texturas de un rol, compartidas entre batallas. Si falla se podrá reintentar. */
export function loadBaseTextures(role: BaseRole): Promise<BaseTextures> {
  const known = pending.get(role)
  if (known) return known
  const art = baseArt(role)
  const job = Promise.all(BASE_PIECES.map((piece) => rasterize(art[piece]))).then(
    (textures) => {
      const result = Object.fromEntries(BASE_PIECES.map((piece, i) => [piece, textures[i]])) as BaseTextures
      ready.set(role, result)
      return result
    },
    (error: unknown) => {
      pending.delete(role)
      throw error
    },
  )
  pending.set(role, job)
  return job
}

export const getBaseTextures = (role: BaseRole): BaseTextures | null => ready.get(role) ?? null
