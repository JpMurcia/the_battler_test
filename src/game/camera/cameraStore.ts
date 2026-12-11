import { clampZoom, type CameraState } from './camera'

/**
 * specs/083: estado vivo de la cámara, fuera de React (Constitución § VI). La escena lo aplica en `useTick`; el
 * minimapa lo lee en su propio fotograma; los botones de zoom lo cambian. Solo se avisa a los suscriptores en
 * cambios de zoom, no por fotograma.
 */
interface CameraStore {
  state: CameraState
  /** Ancho y suelo del lienzo, para convertir entre pantalla y mundo fuera de la escena. */
  screenWidth: number
  laneY: number
}

export const cameraStore: CameraStore = {
  state: { centerX: 0, zoom: 1, mode: 'follow', lastGestureAt: Number.NEGATIVE_INFINITY },
  screenWidth: 0,
  laneY: 0,
}

type Listener = (zoom: number) => void
const listeners = new Set<Listener>()

export function setCamera(next: CameraState): void {
  const zoomChanged = next.zoom !== cameraStore.state.zoom
  cameraStore.state = next
  if (zoomChanged) for (const listener of listeners) listener(next.zoom)
}

export function subscribeZoom(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Al empezar una batalla: zoom guardado (o el de por defecto) y seguir el frente. */
export function resetCamera(zoom: number, screenWidth: number): void {
  setCamera({ centerX: screenWidth / 2, zoom: clampZoom(zoom), mode: 'follow', lastGestureAt: Number.NEGATIVE_INFINITY })
}
