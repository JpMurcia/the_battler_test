import type { ThemePreset } from '../types'
import { citadelGold } from './citadelGold'
import { comicBattle } from './comicBattle'
import { skyAnime } from './skyAnime'

export const THEMES: readonly ThemePreset[] = [citadelGold, skyAnime, comicBattle]
export const DEFAULT_THEME = citadelGold

/** FR-007: un id ausente o desconocido (fila antigua, dato dañado) se resuelve al tema por defecto. */
export function resolveTheme(id?: string): ThemePreset {
  return THEMES.find((theme) => theme.id === id) ?? DEFAULT_THEME
}
