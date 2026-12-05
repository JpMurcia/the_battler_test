import { useEffect, useState, type RefObject } from 'react'
import type { Orientation } from './worldGeometry'

export interface Frame {
  orient: Orientation
  /** Ancho / alto del marco, redondeado a décimas para no repintar por cada píxel. */
  ratio: number
}

/** specs/064 (FR-003). Horizontal o vertical según el marco del mapa; solo cambia al redimensionar, nunca por fotograma. */
export function useOrientation(ref: RefObject<HTMLElement | null>): Frame {
  const [frame, setFrame] = useState<Frame>({ orient: 'land', ratio: 2 })
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width <= 0 || height <= 0) return
      const ratio = Math.round((width / height) * 10) / 10
      const orient: Orientation = ratio < 1 ? 'port' : 'land'
      setFrame((prev) => (prev.ratio === ratio && prev.orient === orient ? prev : { orient, ratio }))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return frame
}
