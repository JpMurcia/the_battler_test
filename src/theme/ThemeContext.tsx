import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { useMetaStore } from '../state/useMetaStore'
import { applyTheme } from './applyTheme'
import { resolveTheme } from './presets'
import type { ThemeId } from './types'
import { ThemeContext } from './useTheme'

/** specs/046 (FR-005/FR-006). Tema efectivo = previsualización o, si no hay, el guardado en Ajustes. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const savedId = useMetaStore((state) => state.settings.themeId)
  const [previewId, preview] = useState<ThemeId | null>(null)
  const theme = resolveTheme(previewId ?? savedId)

  useLayoutEffect(() => applyTheme(theme), [theme])

  const value = useMemo(() => ({ theme, preview }), [theme])
  return <ThemeContext value={value}>{children}</ThemeContext>
}
