# Data model

## ThemePreset (`src/theme/types.ts`)

`id: ThemeId` (`'citadel-gold' | 'sky-anime' | 'comic-battle'`), `name`, `mode` (`dark-atmospheric | light-glass | cartoon-flat`), `colorScheme` (`dark | light`), `tokens: ThemeTokens`, `rarity: Record<RarityType, string>`.

`ThemeTokens` es un registro exacto (el tipo obliga a que ningún preset omita una clave). Cada clave se publica como `--ui-<kebab>`:

| Grupo | Tokens |
|---|---|
| Superficie | bg-canvas, backdrop, surface-glass, surface-elevated, scrim, tint, tint-strong |
| Borde | border-subtle, border-strong, border-accent, border-w |
| Texto | text-primary, text-secondary, text-faint, text-on-accent |
| Acción | cta-grad, cta-text, accent-info, accent-warm, accent-special, accent-gold, accent-danger, accent-success, accent-pink |
| Forma | radius, radius-sm, chamfer, blur, shadow, line |
| Tipografía | font-display, font-body |

Rarezas: `--ui-rarity-<normal|especial|raro|superraro|megarraro|legendario|colaboracion>` (en el prototipo, `--r-*`). Los valores comunes salen de los bloques `body{…}` y `body[data-skin=…]` de `docs/design/mlbb-ui-prototype.html`; los que el prototipo no tiene (backdrop, scrim, tintes, text-faint, text-on-accent, accent-warm/special/gold/pink, radius-sm, border-strong) se derivan de su paleta.

## Alias heredados

| `--bc-*` | `--ui-*` |
|---|---|
| bg, bg-1, bg-2 / surface / glass / scrim | bg-canvas / surface-glass / surface-glass / scrim |
| text, text-dim, text-faint, text-on-accent | text-primary, text-secondary, text-faint, text-on-accent |
| border, border-strong | border-subtle, border-strong |
| cyan, orange, purple, gold, red, green, pink (respaldo hex) | accent-info, warm, special, gold, danger, success, pink |
| gradient-primary | cta-grad |
| radius-sm/md/lg | radius-sm / radius / radius |
| font-heading, font-body | font-display, font-body |
| glow-* (color) | `transparent` |
| espaciado, escala tipográfica, pesos, capas y duraciones | sin cambios |

Los `.tag--*` y orbes de rareza usan `--ui-rarity-*` mediante nuevos alias `--bc-rarity-*`.

## BrandConfig (`src/theme/brandConfig.ts`)

`id`, `gameName`, `subtitle`, `currencies { xp, catFood, np }`, `sections { expedition, workshop }`, `rarities: Record<RarityType, BrandText>`; `BrandText = { es: string; en?; zh?; fr? }`. `BRANDS = { classic, zarpaReal }` y `ACTIVE_BRAND = BRANDS.classic`.

## Persistencia

`SettingsRow` y `MetaSettings` suman `themeId?: string`. `resolveTheme(id?: string): ThemePreset` devuelve Citadel Gold si no existe. Sin versión nueva de Dexie.

## API de tema

`applyTheme(preset, root = document.documentElement)` escribe variables, `data-theme` y `color-scheme`. `useTheme(): { theme, themes, preview(id | null) }`. `useBrand(): { text(BrandText): string, brand }`.
