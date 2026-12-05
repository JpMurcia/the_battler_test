import type { Season } from './worldModel'

/**
 * specs/064 (FR-004). Colores de la ilustración del Mundo Felino (mockup aprobado). Viven en un `.ts` porque son
 * pintura de la escena, como las bases de `src/game/bases`; la interfaz alrededor usa tokens `--ui-*`.
 */
export const INK = '#1c1730'

export const ART = {
  ink: INK,
  white: '#fbf6e8',
  snow: '#ffffff',
  red: '#d9473a',
  rock: '#8a6a4a',
  wood: '#7a4e2d',
  boat: '#b5653a',
  lamp: '#ffe9a3',
  glow: '#fff4b8',
  gold: '#f5d061',
  amber: '#d98a1c',
  pink: '#e46a8c',
  violet: '#b46ad0',
  sand: '#e2b56a',
  box: '#c9955a',
  boxDark: '#a77446',
  sun: '#ffd35a',
  sunRim: '#f59e2a',
  cactus: '#4f9a55',
  stone: '#7d8aa6',
  stoneLight: '#94a2bd',
  canRed: '#c46f5a',
  canBlue: '#6f9fd1',
  canGrey: '#9fb3c8',
  canTop: '#dfe6ee',
  fish: '#3a6ea8',
  castle: '#3a2f55',
  castleTower: '#463868',
  castleRoof: '#6b4aa0',
  gate: '#1a1428',
  mask: '#f4efe6',
  maskEye: '#c23b5a',
  aura: '#a46bff',
  cat: '#f2a65a',
  gem: '#7fe3ff',
  slot: '#3a4766',
  lockedStop: '#2b3754',
  lockIcon: '#c3cde0',
  road: '#e7d3a4',
  shadow: '#000000',
  plate: '#0f182a',
  // specs/075: faro y barco del Archipiélago (hoja aprobada).
  lighthouseRoof: '#d9542f',
  hull: '#7a5636',
  hullDark: '#5a3e26',
  sail: '#eef2f6',
  flag: '#1e1e28',
  beam: '#fff6c4',
  plateText: '#fbf6e8',
  plateGold: '#e2bd67',
  plateBar: '#ffffff',
  label: '#ffe9a3',
  goldText: '#3b2004',
  moon: '#ffe9a3',
  sword: '#dfe6ee',
  deco: { dunes: '#d9a95b', fortress: '#4b3b66', trunk: '#6b4a2c' },
} as const

export interface SeasonPalette {
  sea: readonly [string, string]
  shore: string
  ground: readonly string[]
  foliage: string
  deco: string
  sky: readonly [string, string]
  /** Velo sobre toda la escena: atardecer en otoño, frío en invierno. */
  tint: string
  tintOpacity: number
  sun: string | null
}

export const SEASON_PALETTES: Record<Season, SeasonPalette> = {
  spring: { sea: ['#6cd0ec', '#2a7fb3'], shore: '#f3dfa2', ground: ['#9ad66f', '#58ab5c', '#ecc77c', '#a7c483', '#b3cfa8', '#7a6497'], foliage: '#3d8c48', deco: '#2f7a3c', sky: ['#9fd8ff', '#e8f7ff'], tint: '#ffffff', tintOpacity: 0, sun: '#fff6c4' },
  autumn: { sea: ['#4d9cc2', '#1c537f'], shore: '#e9cf94', ground: ['#e0a854', '#c86a33', '#e6b46c', '#b8925f', '#c4a07e', '#5f4877'], foliage: '#c8532b', deco: '#a3431f', sky: ['#ffb36e', '#ffe6c2'], tint: '#ff7828', tintOpacity: 0.1, sun: '#ffd27a' },
  summer: { sea: ['#3fc4e0', '#13709f'], shore: '#ffe7a8', ground: ['#b5e06a', '#6fbf4f', '#f6cf72', '#c6d97a', '#c2dca0', '#8a6aa6'], foliage: '#2f9a52', deco: '#e0662f', sky: ['#62c4ff', '#d9f3ff'], tint: '#ffd23c', tintOpacity: 0.08, sun: '#fff09a' },
  winter: { sea: ['#8ec1dc', '#3a6a92'], shore: '#f1f5fa', ground: ['#f1f6fc', '#dbe8f3', '#efe8d8', '#e6eef6', '#e1e8f0', '#8f86ad'], foliage: '#6d8ea6', deco: '#8aa5bb', sky: ['#bcd0ea', '#f0f5ff'], tint: '#8cb4ff', tintOpacity: 0.12, sun: null },
}

/** Trazo de tinta común a todo el arte del mundo. */
export const INKED = { stroke: ART.ink, strokeWidth: 3, strokeLinejoin: 'round' as const }
