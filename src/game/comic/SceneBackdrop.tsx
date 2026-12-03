import { useId, type ReactNode } from 'react'
import type { SceneBackdropId } from '../../data/unitPresentation'

/** specs/048. Ilustración del mundo (colores propios, no de la interfaz), portada del prototipo aprobado. */
const SKY: Record<SceneBackdropId, [top: string, bottom: string, ground: string]> = {
  tower: ['#f0a25c', '#ffe0a8', '#7a5a4a'],
  forest: ['#8fcfa8', '#e6f2c0', '#4f7a4a'],
  sea: ['#4f9fd0', '#d6f0f5', '#d9bd8a'],
  forge: ['#4a2430', '#d9683c', '#3a2a30'],
  cave: ['#2a2a54', '#5a5a9c', '#35315a'],
  court: ['#8a4a5c', '#f0c9a0', '#a5705a'],
  roof: ['#1c2452', '#5a5f9c', '#33345f'],
  snow: ['#a9c9e6', '#f3f9ff', '#e6f0f8'],
  bridge: ['#86b8e0', '#f7e8c8', '#8a8a94'],
  library: ['#5a3a2c', '#c98c5a', '#6b4630'],
  tavern: ['#6a3f28', '#f0b968', '#7a4c30'],
  sky: ['#4a8fd6', '#cfeefb', '#e9f6fb'],
}

const LINE = { stroke: '#1c1730', strokeWidth: 3, strokeLinejoin: 'round' as const }

const tri = (x: number, y: number, half: number, height: number, fill: string) => <path key={`${x}-${half}`} d={`M${x - half} ${y}L${x} ${y - height}L${x + half} ${y}Z`} fill={fill} {...LINE} />
const box = (x: number, y: number, w: number, h: number, fill: string, key = `${x}-${y}`) => <rect key={key} x={x} y={y} width={w} height={h} fill={fill} {...LINE} />
const tower = (x: number, height: number, w: number, wall: string, roof: string) => (
  <g key={`t${x}`}>
    {box(x - w / 2, 224 - height, w, height, wall)}
    <path d={`M${x - w * 0.65} ${224 - height}L${x} ${224 - height - w}L${x + w * 0.65} ${224 - height}Z`} fill={roof} {...LINE} />
    {box(x - 6, 224 - height + 20, 12, 20, '#5a4a52', 'w')}
  </g>
)
const cloud = (x: number, y: number, k: number) => <path key={`c${x}`} d={`M${x} ${y}q${8 * k} ${-26 * k} ${34 * k} ${-16 * k}q${20 * k} ${-22 * k} ${40 * k} 0q${26 * k} ${-4 * k} ${24 * k} ${16 * k}Z`} fill="#fff" opacity=".9" />

const DECOR: Record<SceneBackdropId, ReactNode> = {
  tower: (
    <>
      <circle cx="300" cy="90" r="46" fill="#fff0c2" />
      {tower(52, 130, 56, '#e8dcc8', '#a9583f')}
      {tower(340, 100, 46, '#d9cbb5', '#a9583f')}
    </>
  ),
  forest: [20, 90, 150, 260, 330, 390].map((x, i) => tri(x, 224, 44, 150 - (x % 40) * 1.5, i % 2 ? '#58965c' : '#3d7a52')),
  sea: (
    <>
      <path d="M0 170Q50 156 100 170T200 170T300 170T400 170V260H0Z" fill="#2f7fb0" />
      <path d="M230 160L250 190H350L372 160Z" fill="#8a5436" {...LINE} />
      <path d="M296 160V60L356 140Z" fill="#fff3da" {...LINE} />
    </>
  ),
  forge: (
    <>
      {box(250, 70, 130, 150, '#6b4a4a')}
      <path d="M276 220V150Q315 100 354 150V220Z" fill="#ffb347" {...LINE} />
      <path d="M290 220Q300 160 315 190Q326 150 340 220Z" fill="#fff0b0" />
      {box(40, 190, 70, 14, '#4a4f5c')}
      {box(62, 204, 26, 20, '#3a3f4c')}
    </>
  ),
  cave: (
    <>
      {[30, 90, 170, 250, 330, 380].map((x) => (
        <path key={x} d={`M${x - 26} 0L${x} ${50 + (x % 60)}L${x + 26} 0Z`} fill="#211f42" {...LINE} />
      ))}
      {tri(60, 224, 14, 50, '#8fdcf5')}
      {tri(330, 224, 18, 66, '#c9a5f0')}
      {tri(356, 224, 12, 40, '#8fdcf5')}
    </>
  ),
  court: [20, 120, 260, 350].map((x) => (
    <g key={x}>
      {box(x, 20, 28, 204, '#f3e3c8')}
      {x > 100 && x < 300 && <path d={`M${x + 50} 10h44v96l-22-18-22 18z`} fill="#b8323f" {...LINE} />}
    </g>
  )),
  roof: (
    <>
      <circle cx="310" cy="66" r="40" fill="#fff3c4" />
      {tri(60, 230, 90, 80, '#7a3f4a')}
      {tri(190, 240, 80, 60, '#8f4d56')}
      {tri(330, 230, 100, 90, '#7a3f4a')}
    </>
  ),
  snow: (
    <>
      {tri(90, 224, 130, 150, '#8fa9c9')}
      {tri(300, 224, 150, 190, '#7a97ba')}
      <path d="M264 80L300 34L336 80L318 74L300 90L284 74Z" fill="#fff" />
      {Array.from({ length: 26 }, (_unused, i) => (
        <circle key={i} cx={(i * 61) % 400} cy={(i * 97) % 220} r={2 + (i % 3)} fill="#fff" />
      ))}
    </>
  ),
  bridge: (
    <>
      <path d="M0 190H400V226H340Q300 140 250 226H150Q100 140 60 226H0Z" fill="#a5a3ad" {...LINE} />
      <path d="M0 178H400V192H0Z" fill="#c3c0c8" {...LINE} />
    </>
  ),
  library: [20, 90, 160].map((y) => (
    <g key={y}>
      {box(0, y + 48, 400, 10, '#4a2f22')}
      {Array.from({ length: 20 }, (_unused, i) => box(i * 20 + 2, y + ((i * 7) % 12), 14, 48 - ((i * 7) % 12), ['#b8434a', '#3f7a8c', '#d9a23c', '#5a8a5b', '#7b5a9c'][i % 5]))}
    </g>
  )),
  tavern: (
    <>
      {[80, 200, 320].map((x) => (
        <g key={x}>
          <path d={`M${x} 0V50`} {...LINE} />
          <path d={`M${x - 18} 70L${x - 10} 48H${x + 10}L${x + 18} 70Z`} fill="#d9a23c" {...LINE} />
          <circle cx={x} cy="76" r="26" fill="#fff0b0" opacity=".4" />
        </g>
      ))}
      {box(250, 176, 140, 14, '#8a5436')}
      {box(270, 190, 12, 34, '#6b4630')}
      {box(360, 190, 12, 34, '#6b4630')}
    </>
  ),
  sky: (
    <>
      <circle cx="320" cy="64" r="38" fill="#fff3c4" />
      {cloud(30, 90, 1)}
      {cloud(210, 130, 0.9)}
      {cloud(120, 190, 1.2)}
    </>
  ),
}

export function SceneBackdrop({ id }: { id: SceneBackdropId }) {
  const gradient = useId()
  const [top, bottom, ground] = SKY[id]
  return (
    <svg className="comic-panel__art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id={gradient} x2="0" y2="1">
          <stop stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${gradient})`} />
      {DECOR[id]}
      <path d="M0 222H400V260H0Z" fill={ground} {...LINE} />
    </svg>
  )
}

/** Destello de impacto entre dos unidades. */
export function ImpactBurst() {
  return (
    <svg className="comic-panel__burst" viewBox="-50 -50 100 100" aria-hidden="true">
      <path d="M0-46 10-20 34-34 24-8 48 4 22 12 30 38 6 24-6 48-14 22-38 32-24 8-48-4-22-12-30-38-8-22Z" fill="#fff0b0" {...LINE} />
    </svg>
  )
}
