import { useEffect, type RefObject } from 'react'
import { clampZoom, panBy, zoomAround } from './camera'
import { cameraStore, setCamera } from './cameraStore'
import { useGameStore } from '../../state/useGameStore'
import { useMetaStore } from '../../state/useMetaStore'

/** Cada paso de rueda o de botón cambia el zoom en este factor. */
const WHEEL_FACTOR = 1.12
/** El zoom elegido se guarda un momento después del último gesto (no en cada fotograma). */
const SAVE_DELAY_MS = 600

let saveTimer: ReturnType<typeof setTimeout> | undefined

/** specs/083 (FR-008): recuerda el último zoom del jugador. */
export function scheduleZoomSave(): void {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    const zoom = clampZoom(cameraStore.state.zoom)
    const meta = useMetaStore.getState()
    if (meta.settings.battleZoom !== zoom) meta.updateSettings({ battleZoom: zoom })
  }, SAVE_DELAY_MS)
}

/** Zoom por pasos alrededor de un punto de la pantalla (botones +/–, rueda). */
export function stepZoom(direction: 1 | -1, anchorX = cameraStore.screenWidth / 2): void {
  if (cameraStore.screenWidth <= 0 || useGameStore.getState().paused) return
  const { state, screenWidth } = cameraStore
  const next = direction > 0 ? state.zoom * WHEEL_FACTOR : state.zoom / WHEEL_FACTOR
  setCamera(zoomAround(state, next, anchorX, screenWidth, performance.now()))
  scheduleZoomSave()
}

/**
 * specs/083 (US3): arrastrar con un dedo mueve la vista; pellizcar con dos acerca o aleja; la rueda también. Los
 * gestos viven en el contenedor del lienzo (el mando está fuera), así que arrastrar nunca despliega. En pausa, nada.
 */
export function useCameraGestures(elementRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = elementRef.current
    if (!element) return
    const pointers = new Map<number, number>()
    let pinchDistance = 0

    const localX = (clientX: number) => clientX - element.getBoundingClientRect().left
    const blocked = () => cameraStore.screenWidth <= 0 || useGameStore.getState().paused

    const onDown = (event: PointerEvent) => {
      if (blocked()) return
      element.setPointerCapture?.(event.pointerId)
      pointers.set(event.pointerId, event.clientX)
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()]
        pinchDistance = Math.abs(a - b)
      }
    }
    const onMove = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId)
      if (previous === undefined || blocked()) return
      const now = performance.now()
      if (pointers.size === 1) {
        setCamera(panBy(cameraStore.state, event.clientX - previous, cameraStore.screenWidth, now))
      } else if (pointers.size === 2) {
        pointers.set(event.pointerId, event.clientX)
        const [a, b] = [...pointers.values()]
        const distance = Math.abs(a - b)
        if (pinchDistance > 8 && distance > 8) {
          const anchor = localX((a + b) / 2)
          setCamera(zoomAround(cameraStore.state, cameraStore.state.zoom * (distance / pinchDistance), anchor, cameraStore.screenWidth, now))
        }
        pinchDistance = distance
        return
      }
      pointers.set(event.pointerId, event.clientX)
    }
    const onUp = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return
      pinchDistance = 0
      scheduleZoomSave()
    }
    const onWheel = (event: WheelEvent) => {
      if (blocked()) return
      event.preventDefault()
      stepZoom(event.deltaY < 0 ? 1 : -1, localX(event.clientX))
    }

    element.addEventListener('pointerdown', onDown)
    element.addEventListener('pointermove', onMove)
    element.addEventListener('pointerup', onUp)
    element.addEventListener('pointercancel', onUp)
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      element.removeEventListener('pointerdown', onDown)
      element.removeEventListener('pointermove', onMove)
      element.removeEventListener('pointerup', onUp)
      element.removeEventListener('pointercancel', onUp)
      element.removeEventListener('wheel', onWheel)
    }
  }, [elementRef])
}
