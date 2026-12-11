import { describe, expect, it } from 'vitest'
import {
  cameraTransform,
  centerOn,
  clampCenter,
  clampZoom,
  defaultZoom,
  FOLLOW_RESUME_MS,
  panBy,
  stepFollow,
  zoomAround,
  type CameraState,
} from '../../../src/game/camera/camera'

const W = 800
const cam = (over: Partial<CameraState> = {}): CameraState => ({ centerX: 400, zoom: 1, mode: 'follow', lastGestureAt: -Infinity, ...over })

describe('cámara de batalla (specs/083)', () => {
  it('limita el zoom entre ×1 y ×2', () => {
    expect(clampZoom(0.5)).toBe(1)
    expect(clampZoom(3)).toBe(2)
    expect(clampZoom(Number.NaN)).toBe(1)
    expect(clampZoom(1.42)).toBe(1.42)
  })

  it('empieza en ×1,4 en pantallas bajas y en todo el campo en las altas', () => {
    expect(defaultZoom(364)).toBe(1.4)
    expect(defaultZoom(700)).toBe(1)
  })

  it('a ×1 la vista es el encuadre de hoy, fija en el centro', () => {
    expect(clampCenter(0, 1, W)).toBe(400)
    expect(cameraTransform(cam(), W, 250)).toEqual({ x: 0, y: 0, scale: 1 })
  })

  it('no deja ver más allá de los bordes del campo', () => {
    expect(clampCenter(0, 2, W)).toBe(200)
    expect(clampCenter(9999, 2, W)).toBe(600)
  })

  it('el suelo queda a la misma altura de pantalla con cualquier zoom', () => {
    const laneY = 230
    const t = cameraTransform(cam({ zoom: 2, centerX: 300 }), W, laneY)
    expect(laneY * t.scale + t.y).toBeCloseTo(laneY)
    // El centro de la vista cae en el centro de la pantalla.
    expect(300 * t.scale + t.x).toBeCloseTo(W / 2)
  })

  it('arrastrar mueve el mundo con el dedo y pasa a manual', () => {
    const next = panBy(cam({ zoom: 2, centerX: 400 }), 100, W, 1000)
    expect(next.centerX).toBe(350)
    expect(next.mode).toBe('manual')
    expect(next.lastGestureAt).toBe(1000)
  })

  it('el zoom deja quieto el punto bajo el dedo', () => {
    const before = cam({ zoom: 1.4, centerX: 400 })
    const anchor = 600
    const worldBefore = before.centerX + (anchor - W / 2) / before.zoom
    const after = zoomAround(before, 1.8, anchor, W, 0)
    const worldAfter = after.centerX + (anchor - W / 2) / after.zoom
    expect(worldAfter).toBeCloseTo(worldBefore)
  })

  it('el minimapa centra la vista en un punto', () => {
    expect(centerOn(cam({ zoom: 2 }), 700, W, 0).centerX).toBe(600)
  })

  it('en manual no se mueve hasta que pasan 3 s sin gestos', () => {
    const manual = cam({ zoom: 2, centerX: 250, mode: 'manual', lastGestureAt: 0 })
    expect(stepFollow(manual, 700, W, 0.1, 1000, false).centerX).toBe(250)
    const resumed = stepFollow(manual, 700, W, 0.1, FOLLOW_RESUME_MS, false)
    expect(resumed.mode).toBe('follow')
    expect(resumed.centerX).toBeGreaterThan(250)
  })

  it('con movimiento reducido salta directo al frente', () => {
    const next = stepFollow(cam({ zoom: 2, centerX: 200 }), 500, W, 0.016, 0, true)
    expect(next.centerX).toBeCloseTo(clampCenter(500 + (W / 2) * 0.15, 2, W))
  })
})
