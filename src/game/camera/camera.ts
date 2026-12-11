/**
 * specs/083-camara-y-mapa-de-batalla (US3). Cámara de la batalla, pura y sin Pixi: el mundo es el encuadre de hoy
 * (todo el carril cabe en la pantalla a zoom ×1, `layout.ts`) y la cámara lo mueve y lo escala. El suelo queda a la
 * misma altura de pantalla con cualquier zoom, así el mando nunca tapa la línea de combate.
 */

export const MIN_ZOOM = 1
export const MAX_ZOOM = 2
/** Zoom inicial en pantallas bajas (teléfono tumbado); en las altas, todo el campo. */
export const LOW_SCREEN_ZOOM = 1.4
export const LOW_SCREEN_MAX_HEIGHT = 500
/** Sin gestos durante este tiempo, la cámara vuelve a seguir el frente. */
export const FOLLOW_RESUME_MS = 3000
/** Velocidad del deslizamiento al seguir (fracción del camino por segundo). */
export const FOLLOW_RATE = 3
/** El frente se ve algo adelantado respecto al centro: fracción del ancho visible. */
export const FOLLOW_LEAD = 0.15

export interface CameraState {
  /** Centro horizontal en píxeles del mundo (= pantalla a zoom ×1). */
  centerX: number
  zoom: number
  mode: 'follow' | 'manual'
  lastGestureAt: number
}

export interface CameraTransform {
  x: number
  y: number
  scale: number
}

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return MIN_ZOOM
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom * 100) / 100))
}

export function defaultZoom(screenHeight: number): number {
  return screenHeight > 0 && screenHeight <= LOW_SCREEN_MAX_HEIGHT ? LOW_SCREEN_ZOOM : MIN_ZOOM
}

/** El centro no deja ver más allá del mundo: con zoom ×1 queda fijo en el medio. */
export function clampCenter(centerX: number, zoom: number, screenWidth: number): number {
  const half = screenWidth / (2 * zoom)
  return Math.min(screenWidth - half, Math.max(half, centerX))
}

/** Posición y escala del contenedor del mundo. El punto `(centerX, laneY)` cae en `(ancho/2, laneY)`. */
export function cameraTransform(camera: Pick<CameraState, 'centerX' | 'zoom'>, screenWidth: number, laneY: number): CameraTransform {
  const zoom = clampZoom(camera.zoom)
  const centerX = clampCenter(camera.centerX, zoom, screenWidth)
  return { x: screenWidth / 2 - centerX * zoom, y: laneY * (1 - zoom), scale: zoom }
}

/** Arrastrar: el mundo sigue al dedo. */
export function panBy(camera: CameraState, dxScreen: number, screenWidth: number, nowMs: number): CameraState {
  return { ...camera, centerX: clampCenter(camera.centerX - dxScreen / camera.zoom, camera.zoom, screenWidth), mode: 'manual', lastGestureAt: nowMs }
}

/** Zoom manteniendo quieto el punto del mundo que está bajo `anchorScreenX` (el dedo, el ratón o el centro). */
export function zoomAround(camera: CameraState, nextZoom: number, anchorScreenX: number, screenWidth: number, nowMs: number): CameraState {
  const zoom = clampZoom(nextZoom)
  const worldX = camera.centerX + (anchorScreenX - screenWidth / 2) / camera.zoom
  const centerX = clampCenter(worldX - (anchorScreenX - screenWidth / 2) / zoom, zoom, screenWidth)
  return { ...camera, zoom, centerX, mode: 'manual', lastGestureAt: nowMs }
}

/** Llevar la vista a un punto del mundo (minimapa). */
export function centerOn(camera: CameraState, worldX: number, screenWidth: number, nowMs: number): CameraState {
  return { ...camera, centerX: clampCenter(worldX, camera.zoom, screenWidth), mode: 'manual', lastGestureAt: nowMs }
}

/** Centro deseado para seguir al frente: algo por delante del gato más adelantado. */
export function followTarget(frontScreenX: number, zoom: number, screenWidth: number): number {
  return clampCenter(frontScreenX + (screenWidth / zoom) * FOLLOW_LEAD, zoom, screenWidth)
}

/**
 * Un paso del seguimiento. En manual vuelve a seguir tras `FOLLOW_RESUME_MS` sin gestos. Con movimiento reducido
 * salta al objetivo; si no, se desliza.
 */
export function stepFollow(camera: CameraState, frontScreenX: number, screenWidth: number, dtSeconds: number, nowMs: number, reducedMotion: boolean): CameraState {
  let mode = camera.mode
  if (mode === 'manual' && nowMs - camera.lastGestureAt >= FOLLOW_RESUME_MS) mode = 'follow'
  if (mode === 'manual') return { ...camera, centerX: clampCenter(camera.centerX, camera.zoom, screenWidth) }
  const target = followTarget(frontScreenX, camera.zoom, screenWidth)
  const t = reducedMotion ? 1 : Math.min(1, dtSeconds * FOLLOW_RATE)
  return { ...camera, mode, centerX: camera.centerX + (target - camera.centerX) * t }
}
