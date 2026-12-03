import { useEffect, useState } from 'react'
import { getArtKey, getCatArt, type CatForm } from './catArt'
import { getCatFrames, loadCatFrames, type CatFrames } from './catTextures'

/** Piezas del gato, o `null` mientras se preparan, si fallan o si la unidad no tiene arte propio. */
export function useCatFrames(catId: string, form: CatForm = 'Base'): CatFrames | null {
  const key = getArtKey(catId, form)
  const [loaded, setLoaded] = useState<{ key: string; frames: CatFrames } | null>(null)
  useEffect(() => {
    if (!getCatArt(key) || getCatFrames(key)) return
    let cancelled = false
    loadCatFrames(key).then(
      (frames) => {
        if (!cancelled) setLoaded({ key, frames })
      },
      () => {}, // Se queda el diseño de respaldo.
    )
    return () => {
      cancelled = true
    }
  }, [key])
  return getCatFrames(key) ?? (loaded?.key === key ? loaded.frames : null)
}
