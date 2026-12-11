import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { centerOn } from '../../game/camera/camera'
import { cameraStore, setCamera } from '../../game/camera/cameraStore'
import { getLaneScreenX } from '../../game/graphics/layout'
import { useTranslation } from '../../i18n/useTranslation'
import { useGameStore } from '../../state/useGameStore'

/** Colores del minimapa, leídos de los tokens del tema una vez por montaje. */
function readColors(element: HTMLElement) {
  const style = getComputedStyle(element)
  const pick = (name: string) => style.getPropertyValue(name).trim() || style.color
  return {
    track: pick('--ui-border-subtle'),
    ally: pick('--ui-accent-info'),
    enemy: pick('--ui-accent-danger'),
    view: pick('--ui-accent-gold'),
  }
}

/**
 * specs/083 (US4): tira con las dos bases, un punto por unidad y el recuadro de lo que se ve. Se dibuja en su propio
 * `requestAnimationFrame` leyendo el estado sin suscribirse (cero repintados de React por fotograma). Tocar o arrastrar
 * lleva la cámara a ese punto; con el teclado, las flechas.
 */
export function Minimap() {
  const { t } = useTranslation()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const colors = readColors(canvas)
    let frame = 0
    const draw = () => {
      frame = requestAnimationFrame(draw)
      const ratio = globalThis.devicePixelRatio || 1
      const width = Math.round(canvas.clientWidth * ratio)
      const height = Math.round(canvas.clientHeight * ratio)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      const world = cameraStore.screenWidth
      context.clearRect(0, 0, width, height)
      if (world <= 0) return
      const toMini = (worldX: number) => (worldX / world) * width
      const { units, laneLength } = useGameStore.getState()
      const mid = height / 2
      context.fillStyle = colors.track
      context.fillRect(0, mid - ratio, width, 2 * ratio)
      context.fillStyle = colors.ally
      context.fillRect(toMini(getLaneScreenX(0, laneLength, world)) - 3 * ratio, 2 * ratio, 6 * ratio, height - 4 * ratio)
      context.fillStyle = colors.enemy
      context.fillRect(toMini(getLaneScreenX(laneLength, laneLength, world)) - 3 * ratio, 2 * ratio, 6 * ratio, height - 4 * ratio)
      for (const unit of units) {
        context.fillStyle = unit.team === 'Player' ? colors.ally : colors.enemy
        context.beginPath()
        context.arc(toMini(getLaneScreenX(unit.x, laneLength, world)), mid, 2.5 * ratio, 0, Math.PI * 2)
        context.fill()
      }
      const { centerX, zoom } = cameraStore.state
      const half = world / (2 * zoom)
      context.strokeStyle = colors.view
      context.lineWidth = 1.5 * ratio
      context.strokeRect(toMini(centerX - half) + ratio, ratio, toMini(2 * half) - 2 * ratio, height - 2 * ratio)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [])

  const moveTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const world = cameraStore.screenWidth
    if (world <= 0 || useGameStore.getState().paused) return
    const rect = event.currentTarget.getBoundingClientRect()
    setCamera(centerOn(cameraStore.state, ((event.clientX - rect.left) / rect.width) * world, world, performance.now()))
  }

  const updateLabel = (element: HTMLCanvasElement) => {
    const world = cameraStore.screenWidth
    const percent = world > 0 ? Math.round((cameraStore.state.centerX / world) * 100) : 50
    element.setAttribute('aria-valuenow', String(percent))
    element.setAttribute('aria-valuetext', t('battle.minimapValue').replace('{percent}', String(percent)))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const world = cameraStore.screenWidth
    if (world <= 0 || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    const step = (event.key === 'ArrowRight' ? 1 : -1) * world * 0.1
    setCamera(centerOn(cameraStore.state, cameraStore.state.centerX + step, world, performance.now()))
    updateLabel(event.currentTarget)
  }

  return (
    <canvas
      ref={canvasRef}
      className="battle-minimap"
      role="slider"
      tabIndex={0}
      aria-label={t('battle.minimap')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={50}
      aria-valuetext={t('battle.minimapValue').replace('{percent}', '50')}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture?.(event.pointerId)
        moveTo(event)
      }}
      onPointerMove={(event) => event.buttons > 0 && moveTo(event)}
      onPointerUp={(event) => updateLabel(event.currentTarget)}
      onKeyDown={onKeyDown}
    />
  )
}
