import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { configDefaults, defineConfig, type Plugin } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { APP_MANIFEST } from './src/pwa/manifest.ts'

/** specs/057: ruta donde el teléfono descarga el certificado público de la autoridad de casa. */
const HOME_CA_ROUTE = '/certificado-casa.crt'

/**
 * specs/057 (FR-013–FR-015, contracts/movil-command.md). Con `BC_HTTPS_DIR` (lo pone `npm run movil`), `vite preview`
 * sirve con el certificado del PC y entrega solo el certificado público de la autoridad. Sin la variable, nada cambia.
 */
function homeHttps(dir: string | undefined): { https?: { key: Buffer; cert: Buffer }; plugin?: Plugin } {
  if (!dir || !existsSync(join(dir, 'server.key'))) return {}
  const caCert = readFileSync(join(dir, 'ca.crt'))
  return {
    https: { key: readFileSync(join(dir, 'server.key')), cert: readFileSync(join(dir, 'server.crt')) },
    plugin: {
      name: 'battle-cats-home-ca',
      configurePreviewServer(server) {
        server.middlewares.use(HOME_CA_ROUTE, (_req, res) => {
          res.setHeader('Content-Type', 'application/x-x509-ca-cert')
          res.setHeader('Content-Disposition', 'attachment; filename="certificado-casa.crt"')
          res.end(caCert)
        })
      },
    },
  }
}

const home = homeHttps(process.env.BC_HTTPS_DIR)

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // specs/057-instalacion-sin-conexion (research R2): copia completa de cada versión para jugar sin red. La versión
    // nueva espera a que el jugador acepte el aviso (`registerType: 'prompt'`); en desarrollo no se registra nada.
    VitePWA({
      strategies: 'generateSW',
      registerType: 'prompt',
      injectRegister: false,
      devOptions: { enabled: false },
      // FR-003–FR-005: nombre, colores, pantalla completa e iconos (contracts/manifest.md).
      manifest: { ...APP_MANIFEST, display_override: [...APP_MANIFEST.display_override], icons: [...APP_MANIFEST.icons] },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}'],
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
        // El certificado de casa lo sirve el PC, no la copia guardada.
        navigateFallbackDenylist: [/^\/certificado-casa\.crt$/],
        // El bloque de Pixi pasa del límite de 2 MiB por defecto.
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
    }),
    ...(home.plugin ? [home.plugin] : []),
  ],
  preview: home.https ? { https: home.https } : {},
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    globals: true,
    // Vitest sustituye por '' cualquier .css que no procesa, incluso con `?raw`. tests/unit/theme/designTokens.test.ts
    // lee theme.css/index.css como texto (`?raw`) para hacer cumplir la política de tokens: solo esos imports se procesan.
    css: { include: [/\.css\?raw$/] },
    // `.claude/worktrees/` guarda copias antiguas del repo (worktrees de la app de escritorio) — sus tests
    // no son parte de este proyecto y duplicaban/inflaban el conteo de `npm test`.
    exclude: [...configDefaults.exclude, '.claude/**'],
  },
})
