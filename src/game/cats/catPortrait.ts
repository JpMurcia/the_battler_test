import { composeCat, getArtKey, getCatArt, type CatForm } from './catArt'
import { CAT_HEAD_BOX, CAT_VIEW_BOX } from './catBoxes'

/** Alto del cuerpo de un gato sin adornos, de orejas a pies. */
const BODY_HEIGHT = 284
const FEET_Y = 290
/** Alto máximo en una escena respecto al cuerpo: por encima, el dibujo se reduce entero para caber. */
const MAX_TALL = 1.12

/** Factor que hace caber en la escena a las formas con torre, copa o estandarte. */
export function getSceneFit(catId: string, form: CatForm = 'Base'): number {
  const box = CAT_VIEW_BOX[getArtKey(catId, form)]
  return box ? Math.min(1, (MAX_TALL * BODY_HEIGHT) / (FEET_Y - box[1])) : 1
}

const cache = new Map<string, string>()

/** Retrato como imagen SVG incrustada; `undefined` si la unidad no tiene arte propio. Con `face`, solo el rostro. */
export function getCatPortrait(catId: string, form: CatForm = 'Base', face = false): string | undefined {
  const key = getArtKey(catId, form)
  const art = getCatArt(key)
  const box = (face ? CAT_HEAD_BOX : CAT_VIEW_BOX)[key]
  if (!art || !box) return undefined
  const id = face ? `${key}#face` : key
  let uri = cache.get(id)
  if (!uri) {
    const drawn = face ? { ...art, parts: art.parts.filter((part) => part.id === 'head') } : art
    uri = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${box[2]}" height="${box[3]}">${composeCat(drawn)}</svg>`)}`
    cache.set(id, uri)
  }
  return uri
}
