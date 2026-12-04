# Contract: manifiesto e iconos

Fuente única: `src/pwa/manifest.ts`. `vite.config.ts` la pasa a VitePWA, y `tests/unit/pwa/manifest.test.ts` la comprueba.

| Campo | Valor |
|---|---|
| `id`, `start_url`, `scope` | `/` |
| `name` | `Battle Cats Web` (marca `classic`; la cambiará la Fase 14) |
| `short_name` | `Battle Cats` (12 caracteres o menos) |
| `lang` | `es` |
| `display` | `standalone` |
| `display_override` | `['fullscreen']` |
| `orientation` | `any` |
| `background_color`, `theme_color` | `#14233f` |
| `icons` | `icons/icon-192.png` (192, `any`), `icons/icon-512.png` (512, `any`), `icons/icon-maskable-512.png` (512, `maskable`) |

## `index.html`

- **Sin URLs externas**: ningún `http://` ni `https://` en `href` ni `src` (lo comprueba una prueba).
- **Metas**:
  - `theme-color` (`#14233f`);
  - `apple-mobile-web-app-capable` y `mobile-web-app-capable` (`yes`);
  - `apple-mobile-web-app-status-bar-style` (`black-translucent`);
  - `apple-mobile-web-app-title` (`Battle Cats`).
- **Enlaces**:
  - `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`;
  - `<link rel="apple-touch-icon" href="/icons/apple-touch-icon-180.png">`.
- **Fondo inmediato**: `<style>html{background:#14233f}</style>`.

## Iconos

- **`icon-maskable-512.png`**: el dibujo cabe en el círculo central del 80 %, y el fondo llega hasta el borde.
- **`apple-touch-icon-180.png`**: sin transparencia.
- **Origen**: todos salen de `src/pwa/appIcon.ts` vía `npm run icons`, una vez aprobada `docs/design/app-icon-sheet.html`.
