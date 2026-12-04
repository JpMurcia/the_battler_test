/**
 * specs/057 (FR-003, FR-004, contracts/manifest.md). Datos de instalación de la app. `vite.config.ts` los pasa a
 * VitePWA, que escribe `manifest.webmanifest`, y `tests/unit/pwa/manifest.test.ts` los comprueba. El nombre es el de la
 * marca `classic` activa; cambiar de marca (Fase 14 del roadmap) solo tiene que tocar este archivo.
 */
export const APP_THEME_COLOR = '#14233f'

export const APP_MANIFEST = {
  id: '/',
  name: 'Battle Cats Web',
  short_name: 'Battle Cats',
  description: 'Defensa felina por carriles',
  lang: 'es',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  display_override: ['fullscreen'],
  orientation: 'any',
  background_color: APP_THEME_COLOR,
  theme_color: APP_THEME_COLOR,
  icons: [
    { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
} as const
