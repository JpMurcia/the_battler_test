#!/usr/bin/env node
/**
 * specs/057 (T020, research R4). Rasteriza el icono aprobado (`src/pwa/appIcon.ts`) a los PNG de la instalación y
 * escribe el favicon SVG. Solo hace falta volver a correrlo si cambia el arte del icono.
 *
 *   npm run icons
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { appIconSvg, type IconKind } from '../src/pwa/appIcon.ts'

const OUT = 'public/icons'
const ICONS: { file: string; kind: IconKind; size: number }[] = [
  { file: 'icon-192.png', kind: 'rounded', size: 192 },
  { file: 'icon-512.png', kind: 'rounded', size: 512 },
  { file: 'icon-maskable-512.png', kind: 'maskable', size: 512 },
  // iOS rellena de negro la transparencia: va opaco y cuadrado, y el sistema redondea las esquinas.
  { file: 'apple-touch-icon-180.png', kind: 'square', size: 180 },
]

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }))
try {
  const page = await browser.newPage()
  for (const { file, kind, size } of ICONS) {
    await page.setViewportSize({ width: size, height: size })
    await page.setContent(`<html><body style="margin:0;background:transparent">${appIconSvg(kind, size)}</body></html>`)
    await page.screenshot({ path: `${OUT}/${file}`, omitBackground: kind === 'rounded', clip: { x: 0, y: 0, width: size, height: size } })
    console.log(`· ${OUT}/${file}`)
  }
} finally {
  await browser.close()
}
writeFileSync('public/favicon.svg', `${appIconSvg('rounded', 64)}\n`)
console.log('· public/favicon.svg')
