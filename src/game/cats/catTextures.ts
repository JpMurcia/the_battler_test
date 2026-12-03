import { Rectangle, Texture } from 'pixi.js'
import { getCatArt, type CatPartId } from './catArt'

export type CatFrameId = CatPartId | 'headEffort' | 'headBlink'

export interface CatFrame {
  texture: Texture
  /** Esquina superior izquierda de la pieza en el lienzo de 300. */
  x: number
  y: number
}

export type CatFrames = Partial<Record<CatFrameId, CatFrame>>

/** Píxeles por unidad del lienzo: nítido en el lobby y a 138 px en batalla. */
export const CAT_TEXTURE_SCALE = 2
const VIEW = { x: -60, y: -100, width: 520, height: 400 }
const SHEET_WIDTH = 1024
/** Separación para que los mipmaps no mezclen piezas. */
const GAP = 12

function loadImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('[specs/050] no se pudo rasterizar la pieza'))
    const width = VIEW.width * CAT_TEXTURE_SCALE
    const height = VIEW.height * CAT_TEXTURE_SCALE
    image.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}">${svg}</svg>`)}`
  })
}

/** Caja de los píxeles visibles, o `null` si no hay ninguno. */
function visibleBox({ data, width, height }: ImageData): { left: number; top: number; width: number; height: number } | null {
  let left = width
  let top = height
  let right = -1
  let bottom = -1
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] === 0) continue
      if (x < left) left = x
      if (x > right) right = x
      if (y < top) top = y
      bottom = y
    }
  }
  return right < 0 ? null : { left, top, width: right - left + 1, height: bottom - top + 1 }
}

async function buildFrames(artKey: string): Promise<CatFrames> {
  const art = getCatArt(artKey)
  if (!art) throw new Error(`[specs/050] sin arte: ${artKey}`)
  const pieces = art.parts.flatMap((part): [CatFrameId, string][] => [
    ...(part.svg ? [[part.id, part.svg] as [CatFrameId, string]] : []),
    ...(part.effort ? [['headEffort', part.effort] as [CatFrameId, string]] : []),
    ...(part.blink ? [['headBlink', part.blink] as [CatFrameId, string]] : []),
  ])
  const images = await Promise.all(pieces.map(([, svg]) => loadImage(svg)))

  const scratch = document.createElement('canvas')
  scratch.width = VIEW.width * CAT_TEXTURE_SCALE
  scratch.height = VIEW.height * CAT_TEXTURE_SCALE
  const pen = scratch.getContext('2d', { willReadFrequently: true })
  if (!pen) throw new Error('[specs/050] sin lienzo 2D')
  const crops = images.map((image) => {
    pen.clearRect(0, 0, scratch.width, scratch.height)
    pen.drawImage(image, 0, 0)
    return visibleBox(pen.getImageData(0, 0, scratch.width, scratch.height))
  })

  let penX = GAP
  let penY = GAP
  let row = 0
  const spots = crops.map((crop) => {
    if (!crop) return null
    if (penX + crop.width + GAP > SHEET_WIDTH) {
      penX = GAP
      penY += row + GAP
      row = 0
    }
    const spot = { x: penX, y: penY }
    penX += crop.width + GAP
    row = Math.max(row, crop.height)
    return spot
  })

  const sheet = document.createElement('canvas')
  sheet.width = SHEET_WIDTH
  sheet.height = penY + row + GAP
  const out = sheet.getContext('2d')
  if (!out) throw new Error('[specs/050] sin lienzo 2D')
  images.forEach((image, i) => {
    const crop = crops[i]
    const spot = spots[i]
    if (crop && spot) out.drawImage(image, crop.left, crop.top, crop.width, crop.height, spot.x, spot.y, crop.width, crop.height)
  })

  const source = Texture.from(sheet).source
  source.scaleMode = 'linear'
  source.mipmapFilter = 'nearest'
  source.autoGenerateMipmaps = true
  source.updateMipmaps()
  const frames: CatFrames = {}
  pieces.forEach(([id], i) => {
    const crop = crops[i]
    const spot = spots[i]
    if (!crop || !spot) return
    frames[id] = {
      texture: new Texture({ source, frame: new Rectangle(spot.x, spot.y, crop.width, crop.height) }),
      x: VIEW.x + crop.left / CAT_TEXTURE_SCALE,
      y: VIEW.y + crop.top / CAT_TEXTURE_SCALE,
    }
  })
  return frames
}

const pending = new Map<string, Promise<CatFrames>>()
const ready = new Map<string, CatFrames>()

/** Una sola hoja por dibujo (`getArtKey`), compartida por todas sus copias y pantallas. Si falla se podrá reintentar. */
export function loadCatFrames(artKey: string): Promise<CatFrames> {
  const known = pending.get(artKey)
  if (known) return known
  const job = buildFrames(artKey).then(
    (frames) => {
      ready.set(artKey, frames)
      return frames
    },
    (error: unknown) => {
      pending.delete(artKey)
      throw error
    },
  )
  pending.set(artKey, job)
  return job
}

export const getCatFrames = (artKey: string): CatFrames | null => ready.get(artKey) ?? null
