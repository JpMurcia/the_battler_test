import type { ThemePreset } from '../../theme/types'

/**
 * specs/047 (research.md 6). Fondos del lobby como datos: capas de formas en un lienzo virtual de 1000×600 (el suelo,
 * abajo), coloreadas con el tema. Arte propio, sin imágenes.
 */
export const BACKDROP_IDS = ['ciudadela', 'marcas', 'cielo'] as const
export type BackdropId = (typeof BACKDROP_IDS)[number]

export const BACKDROP_WIDTH = 1000
export const BACKDROP_HEIGHT = 600

export type BackdropTone = 'light' | 'cloud' | 'far' | 'mid' | 'near' | 'glow'

export interface BackdropShape {
  tone: BackdropTone
  alpha?: number
  /** Polígono (x, y…), círculo [x, y, r] o elipse [x, y, rx, ry]. */
  kind: 'poly' | 'circle' | 'ellipse'
  at: number[]
}

export interface BackdropLayer {
  depth: number
  shapes: BackdropShape[]
}

export interface Backdrop {
  id: BackdropId
  nameKey: 'lobby.backdrop.ciudadela' | 'lobby.backdrop.marcas' | 'lobby.backdrop.cielo'
  layers: BackdropLayer[]
}

const poly = (tone: BackdropTone, ...at: number[]): BackdropShape => ({ kind: 'poly', tone, at })
const circle = (tone: BackdropTone, x: number, y: number, r: number, alpha = 1): BackdropShape => ({ kind: 'circle', tone, at: [x, y, r], alpha })
const ellipse = (tone: BackdropTone, x: number, y: number, rx: number, ry: number, alpha = 1): BackdropShape => ({ kind: 'ellipse', tone, at: [x, y, rx, ry], alpha })

const cloud = (x: number, y: number, s: number): BackdropShape[] => [
  ellipse('cloud', x, y, 90 * s, 20 * s),
  circle('cloud', x - 30 * s, y - 14 * s, 26 * s),
  circle('cloud', x + 20 * s, y - 20 * s, 34 * s),
]

const tower = (tone: BackdropTone, x: number, top: number, w: number, base: number): BackdropShape[] => [
  poly(tone, x, base, x, top, x + w, top, x + w, base),
  poly(tone, x - w * 0.18, top, x + w / 2, top - w * 1.1, x + w * 1.18, top),
  poly('glow', x + w * 0.4, top + w * 0.8, x + w * 0.4, top + w * 0.45, x + w * 0.5, top + w * 0.3, x + w * 0.6, top + w * 0.45, x + w * 0.6, top + w * 0.8),
]

const pine = (tone: BackdropTone, x: number, base: number, s: number): BackdropShape[] => [
  poly(tone, x - 34 * s, base, x, base - 130 * s, x + 34 * s, base),
  poly(tone, x - 26 * s, base - 50 * s, x, base - 170 * s, x + 26 * s, base - 50 * s),
]

const island = (x: number, y: number, s: number): BackdropShape[] => [
  poly('mid', x - 120 * s, y, x + 120 * s, y, x + 60 * s, y + 70 * s, x + 8 * s, y + 130 * s, x - 70 * s, y + 60 * s),
  ellipse('near', x, y, 120 * s, 22 * s),
]

const ground = (): BackdropShape[] => [ellipse('near', 500, 620, 900, 130), ellipse('light', 500, 552, 300, 30, 0.14)]

export const BACKDROPS: Backdrop[] = [
  {
    id: 'ciudadela',
    nameKey: 'lobby.backdrop.ciudadela',
    layers: [
      { depth: 0.15, shapes: [circle('light', 740, 130, 96, 0.14), circle('light', 740, 130, 62, 0.85), ...cloud(210, 130, 1.2), ...cloud(880, 240, 0.9)] },
      { depth: 0.35, shapes: [poly('far', -60, 560, -60, 400, 120, 290, 260, 380, 430, 260, 620, 390, 800, 280, 1060, 420, 1060, 560)] },
      {
        depth: 0.6,
        shapes: [
          ...tower('mid', 150, 290, 70, 560),
          ...tower('mid', 790, 270, 78, 560),
          ...tower('mid', 70, 380, 50, 560),
          ...tower('mid', 900, 370, 54, 560),
          poly('mid', 90, 560, 90, 440, 130, 440, 130, 460, 170, 460, 170, 440, 830, 440, 830, 460, 870, 460, 870, 440, 930, 440, 930, 560),
          ...tower('mid', 330, 250, 60, 560),
          ...tower('mid', 620, 230, 62, 560),
        ],
      },
      { depth: 1, shapes: ground() },
    ],
  },
  {
    id: 'marcas',
    nameKey: 'lobby.backdrop.marcas',
    layers: [
      { depth: 0.15, shapes: [circle('glow', 250, 170, 100, 0.2), circle('glow', 250, 170, 66, 0.9), ...cloud(640, 110, 1.3)] },
      { depth: 0.35, shapes: [poly('far', -60, 560, -60, 360, 90, 350, 130, 270, 300, 265, 340, 390, 560, 400, 600, 300, 780, 290, 820, 360, 1060, 350, 1060, 560)] },
      { depth: 0.6, shapes: [...pine('mid', 80, 540, 1.3), ...pine('mid', 180, 550, 1), ...pine('mid', 860, 545, 1.4), ...pine('mid', 950, 550, 1), ...pine('mid', 760, 550, 0.8), poly('mid', -60, 600, -60, 520, 300, 500, 700, 500, 1060, 520, 1060, 600)] },
      { depth: 1, shapes: ground() },
    ],
  },
  {
    id: 'cielo',
    nameKey: 'lobby.backdrop.cielo',
    layers: [
      { depth: 0.15, shapes: [circle('light', 500, 190, 170, 0.12), circle('light', 500, 190, 120, 0.2), ...cloud(160, 110, 1), ...cloud(830, 90, 1.1)] },
      { depth: 0.35, shapes: [...island(190, 260, 0.7), ...island(830, 230, 0.8), ...tower('far', 170, 190, 40, 262)] },
      { depth: 0.6, shapes: [...cloud(90, 470, 2), ...cloud(930, 450, 2.1), ...cloud(500, 520, 2.4)] },
      { depth: 1, shapes: ground() },
    ],
  },
]

export const getBackdrop = (id: BackdropId): Backdrop => BACKDROPS.find((backdrop) => backdrop.id === id) ?? BACKDROPS[0]

/** Mezcla dos `#rrggbb`; `amount` 0 devuelve `from` y 1 devuelve `to`. */
export function mixHex(from: string, to: string, amount: number): number {
  const channel = (hex: string, shift: number) => (parseInt(hex.slice(1), 16) >> shift) & 0xff
  return [16, 8, 0].reduce((out, shift) => out | (Math.round(channel(from, shift) * (1 - amount) + channel(to, shift) * amount) << shift), 0)
}

export interface ScenePalette extends Record<BackdropTone, number> {
  /** Grosor del contorno de las formas: solo el tema de tinta lo usa. */
  outline: number
  line: number
}

export function getScenePalette(theme: ThemePreset): ScenePalette {
  const { bgCanvas, accentInfo, accentGold, accentSuccess, line } = theme.tokens
  const dark = theme.colorScheme === 'dark'
  return {
    light: dark ? mixHex(accentGold, '#ffffff', 0.5) : mixHex(bgCanvas, '#ffffff', 0.8),
    cloud: mixHex(bgCanvas, '#ffffff', dark ? 0.16 : 0.75),
    far: mixHex(bgCanvas, accentInfo, dark ? 0.22 : 0.3),
    mid: mixHex(bgCanvas, dark ? accentInfo : line, dark ? 0.36 : 0.32),
    near: mixHex(mixHex2(bgCanvas, accentSuccess, dark ? 0.4 : 0.55), line, dark ? 0.35 : 0.15),
    glow: mixHex(accentGold, '#ffffff', 0.15),
    outline: theme.mode === 'cartoon-flat' ? 3 : 0,
    line: mixHex(line, line, 0),
  }
}

function mixHex2(from: string, to: string, amount: number): string {
  return `#${mixHex(from, to, amount).toString(16).padStart(6, '0')}`
}
