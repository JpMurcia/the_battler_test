import type { ThemePreset } from './types'

const kebab = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
const raritySlug = (rarity: string) => rarity.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Todas las variables `--ui-*` de un tema: la única lista, usada al aplicar y en los tests de tokens. */
export function themeVariables(theme: ThemePreset): Record<string, string> {
  const vars: Record<string, string> = {}
  for (const [key, value] of Object.entries(theme.tokens)) vars[`--ui-${kebab(key)}`] = value
  for (const [rarity, value] of Object.entries(theme.rarity)) vars[`--ui-rarity-${raritySlug(rarity)}`] = value
  return vars
}

export function applyTheme(theme: ThemePreset, root: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries(themeVariables(theme))) root.style.setProperty(name, value)
  root.dataset.theme = theme.id
  root.style.colorScheme = theme.colorScheme
}
