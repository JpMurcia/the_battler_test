#!/usr/bin/env node
/**
 * specs/057-instalacion-sin-conexion (T013, research R9). Comprueba de punta a punta que el juego se juega sin red:
 * construye, sirve en localhost (contexto seguro), espera al service worker, corta la red y recarga. Falla si no llega
 * al lobby, si hay peticiones a otros dominios o fallidas, si alguna letra no carga o si el precacheo pasa de 15 MB.
 *
 *   npm run verify:offline
 */
import { spawn, spawnSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'

const PORT = 4174
const ORIGIN = `http://localhost:${PORT}`
const MAX_PRECACHE_BYTES = 15 * 1024 * 1024
const FONTS = ['Cinzel Variable', 'Baloo 2 Variable', 'Outfit Variable', 'Plus Jakarta Sans Variable']
const problems: string[] = []

function step(text: string): void {
  console.log(`· ${text}`)
}

step('Construyendo…')
const build = spawnSync('npm run build', { stdio: 'inherit', shell: true })
if (build.status !== 0) process.exit(build.status ?? 1)

// SC-007: suma lo que el service worker guarda (las URL del precacheo en dist/sw.js).
const sw = readFileSync(join('dist', 'sw.js'), 'utf8')
const urls = [...sw.matchAll(/url:"([^"]+)"/g)].map((match) => match[1])
const precacheBytes = urls.reduce((total, url) => total + statSync(join('dist', url)).size, 0)
step(`Precacheo: ${urls.length} archivos, ${(precacheBytes / 1024 / 1024).toFixed(2)} MB`)
if (precacheBytes > MAX_PRECACHE_BYTES) problems.push(`el precacheo ocupa más de 15 MB`)

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], {
  stdio: 'ignore',
})
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }))

try {
  await waitForServer()
  const context = await browser.newContext()
  const page = await context.newPage()
  page.on('request', (request) => {
    const url = request.url()
    if (!url.startsWith(ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) problems.push(`petición externa: ${url}`)
  })
  page.on('requestfailed', (request) => problems.push(`petición fallida: ${request.url()} (${request.failure()?.errorText})`))
  page.on('pageerror', (error) => problems.push(`error en la página: ${error.message}`))

  step('Primera visita con red…')
  await page.goto(ORIGIN)
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  // Sin `clientsClaim`, el service worker controla la página a partir de la siguiente carga.
  await page.reload()
  const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller))
  if (!controlled) problems.push('el service worker no controla la página')

  // SC-005: la auditoría de Chrome da el juego por instalable, sin avisos de manifiesto ni de iconos.
  const cdp = await context.newCDPSession(page)
  const { installabilityErrors } = (await cdp.send('Page.getInstallabilityErrors')) as { installabilityErrors: { errorId: string }[] }
  const { errors: manifestErrors } = (await cdp.send('Page.getAppManifest')) as { errors: { message: string }[] }
  for (const { errorId } of installabilityErrors) problems.push(`no instalable: ${errorId}`)
  for (const { message } of manifestErrors) problems.push(`manifiesto: ${message}`)
  step(installabilityErrors.length ? 'Chrome no lo da por instalable' : 'Chrome lo da por instalable')

  step('Cortando la red y recargando…')
  await context.setOffline(true)
  const started = Date.now()
  await page.reload()
  await page.locator('.title-screen .lobby-cta').click({ timeout: 15000 })
  // specs/065: sin jugador creado, «Jugar» pide primero un nombre.
  const name = page.getByRole('textbox')
  if (await name.waitFor({ timeout: 3000 }).then(() => true, () => false)) {
    await name.fill('Prueba')
    await name.press('Enter')
  }
  await page.locator('.hub-screen').waitFor({ timeout: 15000 })
  step(`Lobby sin red en ${Date.now() - started} ms`)

  const loaded = await page.evaluate(async (families) => {
    const result: Record<string, boolean> = {}
    for (const family of families) {
      const faces = await document.fonts.load(`700 16px "${family}"`, 'Abc')
      result[family] = faces.length > 0 && faces.every((face) => face.status === 'loaded')
    }
    return result
  }, FONTS)
  for (const [family, ok] of Object.entries(loaded)) if (!ok) problems.push(`no cargó la letra ${family}`)
  await context.close()
} catch (error) {
  problems.push(`la prueba se cortó: ${error instanceof Error ? error.message : String(error)}`)
} finally {
  await browser.close()
  server.kill()
}

if (problems.length) {
  console.error(`\n✗ Sin conexión: ${problems.length} problema(s)`)
  for (const problem of [...new Set(problems)]) console.error(`  - ${problem}`)
  process.exit(1)
}
console.log('\n✓ El juego abre y llega al lobby sin red, sin peticiones externas y con sus letras.')

async function waitForServer(): Promise<void> {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(ORIGIN)).ok) return
    } catch {
      // Todavía arrancando.
    }
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  throw new Error(`el servidor no respondió en ${ORIGIN}`)
}
