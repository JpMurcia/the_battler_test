import { createContext, useContext } from 'react'
import { DEFAULT_THEME } from './presets'
import type { ThemeId, ThemePreset } from './types'

export interface ThemeContextValue {
  theme: ThemePreset
  /** Previsualiza un tema sin guardarlo; `null` vuelve al guardado. */
  preview: (id: ThemeId | null) => void
}

/** Valor inocuo por defecto: una pantalla renderizada sin proveedor (tests) sigue funcionando. */
export const ThemeContext = createContext<ThemeContextValue>({ theme: DEFAULT_THEME, preview: () => {} })

export const useTheme = () => useContext(ThemeContext)
