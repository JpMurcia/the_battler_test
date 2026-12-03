import { extend, useApplication, useTick } from '@pixi/react'
import { Container, Graphics } from 'pixi.js'
import { useCallback, useMemo, useRef, type RefObject } from 'react'
import type { ThemePreset } from '../../theme/types'
import { prefersReducedMotion } from '../motionPreference'
import { BACKDROP_HEIGHT, BACKDROP_WIDTH, getBackdrop, getScenePalette, type BackdropId, type BackdropLayer, type BackdropTone, type ScenePalette } from './backdrops'
import { getParallaxOffset, type Pointer } from './poses'

extend({ Container, Graphics })

const OUTLINED = new Set<BackdropTone>(['far', 'mid', 'near', 'glow'])
const PARTICLE_COUNT = 28
/** Margen para que el parallax nunca enseñe el borde de una capa. */
const COVER_MARGIN = 1.08

function drawLayer(g: Graphics, layer: BackdropLayer, palette: ScenePalette) {
  g.clear()
  for (const { kind, at, tone, alpha = 1 } of layer.shapes) {
    if (kind === 'poly') g.poly(at)
    else if (kind === 'circle') g.circle(at[0], at[1], at[2])
    else g.ellipse(at[0], at[1], at[2], at[3])
    g.fill({ color: palette[tone], alpha })
    if (palette.outline > 0 && alpha === 1 && OUTLINED.has(tone)) g.stroke({ color: palette.line, width: palette.outline, join: 'round' })
  }
}

interface LobbyBackdropProps {
  backdropId: BackdropId
  theme: ThemePreset
  pointerRef: RefObject<Pointer>
}

/** Capas del fondo y partículas. Se redibuja solo al cambiar fondo o tema; por fotograma solo cambian transforms. */
export function LobbyBackdrop({ backdropId, theme, pointerRef }: LobbyBackdropProps) {
  const { app } = useApplication()
  const layersRef = useRef<Container>(null)
  const particlesRef = useRef<Container>(null)
  const clockRef = useRef(0)
  const { layers } = getBackdrop(backdropId)
  const palette = useMemo(() => getScenePalette(theme), [theme])

  const drawParticle = useCallback((g: Graphics) => g.clear().circle(0, 0, 2.4).fill(palette.glow), [palette])

  useTick(({ deltaMS }) => {
    const reduced = prefersReducedMotion()
    if (!reduced) clockRef.current += deltaMS / 1000
    const { width, height } = app.screen
    const scale = Math.max(width / BACKDROP_WIDTH, height / BACKDROP_HEIGHT) * COVER_MARGIN

    // En vertical las capas se estrechan para que quepan más torres o árboles, sin dejar huecos.
    const scaleX = Math.max((width / BACKDROP_WIDTH) * COVER_MARGIN + 0.06, scale * 0.5)

    layersRef.current?.children.forEach((layer, index) => {
      const offset = getParallaxOffset(pointerRef.current, layers[index]?.depth ?? 0, reduced)
      // El cielo (capa 0) no se estrecha: la luna y las nubes no deben deformarse.
      const layerScaleX = index === 0 ? scale : scaleX
      layer.scale.set(layerScaleX, scale)
      layer.x = width / 2 - (BACKDROP_WIDTH / 2) * layerScaleX + offset.x
      layer.y = height - (BACKDROP_HEIGHT / COVER_MARGIN) * scale + offset.y
    })

    const t = clockRef.current
    particlesRef.current?.children.forEach((dot, index) => {
      // Semilla fija por partícula: con movimiento reducido el reparto es estable y quieto.
      const seed = (index * 0.618) % 1
      const rise = (seed + t * (0.012 + (index % 5) * 0.004)) % 1
      dot.x = ((index * 0.381) % 1) * width + Math.sin(t * 0.6 + index) * 14
      dot.y = height * (1 - rise)
      dot.alpha = Math.sin(rise * Math.PI) * 0.55
      dot.scale.set(0.6 + seed * 0.8)
    })
  })

  return (
    <>
      <pixiContainer ref={layersRef}>
        {layers.map((layer, index) => (
          <LayerGraphics key={`${backdropId}-${index}`} layer={layer} palette={palette} />
        ))}
      </pixiContainer>
      <pixiContainer ref={particlesRef}>
        {Array.from({ length: PARTICLE_COUNT }, (_unused, index) => (
          <pixiGraphics key={index} draw={drawParticle} />
        ))}
      </pixiContainer>
    </>
  )
}

function LayerGraphics({ layer, palette }: { layer: BackdropLayer; palette: ScenePalette }) {
  const draw = useCallback((g: Graphics) => drawLayer(g, layer, palette), [layer, palette])
  return <pixiGraphics draw={draw} />
}
