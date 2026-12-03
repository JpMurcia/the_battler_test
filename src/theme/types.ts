import type { RarityType } from '../data/cats'

/** specs/046-design-system-y-plantilla-temas (data-model.md). Contrato de un tema intercambiable en caliente. */
export type ThemeId = 'citadel-gold' | 'sky-anime' | 'comic-battle'

/** Registro exacto: si un preset omite un token, no compila. Cada clave se publica como `--ui-<kebab>`. */
export interface ThemeTokens {
  bgCanvas: string
  backdrop: string
  surfaceGlass: string
  surfaceElevated: string
  scrim: string
  tint: string
  tintStrong: string
  borderSubtle: string
  borderStrong: string
  borderAccent: string
  borderW: string
  textPrimary: string
  textSecondary: string
  textFaint: string
  textOnAccent: string
  ctaGrad: string
  ctaText: string
  accentInfo: string
  accentWarm: string
  accentSpecial: string
  accentGold: string
  accentDanger: string
  accentSuccess: string
  accentPink: string
  radius: string
  radiusSm: string
  chamfer: string
  blur: string
  shadow: string
  line: string
  fontDisplay: string
  fontBody: string
}

export interface ThemePreset {
  id: ThemeId
  name: string
  mode: 'dark-atmospheric' | 'light-glass' | 'cartoon-flat'
  colorScheme: 'dark' | 'light'
  tokens: ThemeTokens
  rarity: Record<RarityType, string>
}
