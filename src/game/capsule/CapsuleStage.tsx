import { Application, extend, useApplication, useTick } from '@pixi/react'
import { Container, Graphics } from 'pixi.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getCapsulePose } from './timeline'

extend({ Container, Graphics })

const MAX_RESOLUTION = 2
const SPARKS = 48
const RAYS = 12

export interface CapsuleStageProps {
  /** Color de la rareza más alta de la tirada. */
  color: number
  shell: number
  line: number
  /** 0–1: más chispas y rayos cuanto más rara. */
  intensity: number
  seconds: number
  onDone: () => void
}

function Scene({ color, shell, line, intensity, seconds, onDone }: CapsuleStageProps) {
  const { app } = useApplication()
  const clockRef = useRef(0)
  const doneRef = useRef(false)
  const capsuleRef = useRef<Container>(null)
  const topRef = useRef<Graphics>(null)
  const glowRef = useRef<Graphics>(null)
  const sparksRef = useRef<Container>(null)

  // Cápsula felina: cúpula con orejas y cara dormida sobre un tarro alto con huella.
  const drawTop = useCallback(
    (g: Graphics) => {
      g.clear()
      for (const s of [-1, 1]) g.poly([s * 92, -34, s * 88, -138, s * 26, -92]).fill(color).stroke({ color: line, width: 6, join: 'round' })
      g.arc(0, 0, 100, Math.PI, 0).closePath().fill(color).stroke({ color: line, width: 6, join: 'round' })
      for (const s of [-1, 1]) g.moveTo(s * 52, -40).quadraticCurveTo(s * 38, -26, s * 24, -40)
      g.stroke({ color: line, width: 6, cap: 'round' })
      g.moveTo(-9, -24).lineTo(0, -16).lineTo(9, -24).stroke({ color: line, width: 6, cap: 'round', join: 'round' })
    },
    [color, line],
  )
  const drawBottom = useCallback(
    (g: Graphics) => {
      g.clear().poly([-100, 0, 100, 0, 78, 112, 58, 126, -58, 126, -78, 112]).fill(shell).stroke({ color: line, width: 6, join: 'round' })
      g.ellipse(0, 80, 22, 17)
      for (const [x, y] of [[-30, 56], [-11, 44], [11, 44], [30, 56]]) g.circle(x, y, 9)
      g.fill(color)
    },
    [color, shell, line],
  )
  const drawGlow = useCallback(
    (g: Graphics) => {
      g.clear()
      const rays = Math.round(RAYS * (0.4 + intensity * 0.6))
      for (let i = 0; i < rays; i += 1) {
        const a = (i / rays) * Math.PI * 2
        g.poly([0, 0, Math.cos(a - 0.09) * 320, Math.sin(a - 0.09) * 320, Math.cos(a + 0.09) * 320, Math.sin(a + 0.09) * 320]).fill({ color, alpha: 0.3 })
      }
      g.circle(0, 0, 150).fill({ color, alpha: 0.35 })
    },
    [color, intensity],
  )
  const drawSpark = useCallback((g: Graphics) => g.clear().poly([0, -7, 2, -2, 7, 0, 2, 2, 0, 7, -2, 2, -7, 0, -2, -2]).fill(color), [color])
  const sparkCount = Math.round(SPARKS * (0.35 + intensity * 0.65))

  useTick(({ deltaMS }) => {
    clockRef.current += deltaMS / 1000
    const t = Math.min(1, clockRef.current / seconds)
    const { width, height } = app.screen
    const scale = Math.min(width, height) / 520
    const pose = getCapsulePose(t)
    if (capsuleRef.current) {
      capsuleRef.current.position.set(width / 2 + pose.shake * 14 * scale, height / 2 + pose.drop * height)
      capsuleRef.current.rotation = pose.shake * 0.14
      capsuleRef.current.scale.set(scale)
    }
    if (topRef.current) {
      topRef.current.y = -pose.open * 150
      topRef.current.rotation = pose.open * 0.5
      topRef.current.alpha = 1 - pose.open * 0.5
    }
    if (glowRef.current) {
      glowRef.current.alpha = pose.glow
      glowRef.current.rotation = clockRef.current * 0.25
      glowRef.current.scale.set(0.35 + pose.glow * 1.1)
    }
    sparksRef.current?.children.forEach((spark, index) => {
      const a = index * 2.399
      const reach = (150 + ((index * 73) % 190)) * pose.burst
      spark.position.set(Math.cos(a) * reach, Math.sin(a) * reach + pose.burst * pose.burst * 60)
      spark.alpha = pose.burst > 0 ? 1 - pose.burst : 0
      spark.rotation = a + pose.burst * 4
      spark.scale.set(0.8 + (index % 4) * 0.35)
    })
    if (t >= 1 && !doneRef.current) {
      doneRef.current = true
      onDone()
    }
  })

  return (
    <pixiContainer ref={capsuleRef}>
      <pixiGraphics ref={glowRef} draw={drawGlow} alpha={0} />
      <pixiGraphics draw={drawBottom} />
      <pixiGraphics ref={topRef} draw={drawTop} />
      <pixiContainer ref={sparksRef}>
        {Array.from({ length: sparkCount }, (_unused, index) => (
          <pixiGraphics key={index} draw={drawSpark} alpha={0} />
        ))}
      </pixiContainer>
    </pixiContainer>
  )
}

/** specs/049. Apertura de la cápsula. Decorativa: la tirada ya está guardada cuando se monta. */
export default function CapsuleStage(props: CapsuleStageProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const { onDone, seconds } = props

  // Si el ticker no avanza (pestaña oculta, lienzo perdido), la apertura termina igualmente.
  useEffect(() => {
    const id = setTimeout(onDone, seconds * 1000 + 800)
    return () => clearTimeout(id)
  }, [onDone, seconds])

  return (
    <div ref={containerRef} className="capsule-stage" aria-hidden="true">
      <Application resizeTo={containerRef} backgroundAlpha={0} resolution={Math.min(globalThis.devicePixelRatio || 1, MAX_RESOLUTION)} autoDensity antialias onInit={() => setReady(true)}>
        {ready && <Scene {...props} />}
      </Application>
    </div>
  )
}
