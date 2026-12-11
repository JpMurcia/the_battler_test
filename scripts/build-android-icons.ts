#!/usr/bin/env node
/**
 * specs/079. Rasteriza el icono aprobado (`src/pwa/appIcon.ts`) a los iconos y pantallas de arranque de Android.
 * Solo hace falta volver a correrlo si cambia el arte del icono.
 *
 *   npm run icons:android
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { ICON_BACKGROUND, appIconSvg } from '../src/pwa/appIcon.ts'

const RES = 'android/app/src/main/res'
const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }

const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }))
try {
  const page = await browser.newPage()
  /** Dibuja `icon` centrado en un lienzo de `width`×`height`. */
  const render = async (path: string, width: number, height: number, icon: string, background: string) => {
    await page.setViewportSize({ width, height })
    await page.setContent(`<html><body style="margin:0;width:${width}px;height:${height}px;display:grid;place-items:center;background:${background}">${icon}</body></html>`)
    await page.screenshot({ path, omitBackground: background === 'transparent' })
  }
  for (const [density, scale] of Object.entries(DENSITIES)) {
    const folder = `${RES}/mipmap-${density}`
    const legacy = 48 * scale
    await render(`${folder}/ic_launcher.png`, legacy, legacy, appIconSvg('rounded', legacy), 'transparent')
    await render(`${folder}/ic_launcher_round.png`, legacy, legacy, `<div style="border-radius:50%;overflow:hidden;line-height:0">${appIconSvg('maskable', legacy)}</div>`, 'transparent')
    // Icono adaptable: lienzo de 108 dp del que el teléfono enseña los 72 del centro.
    const canvas = 108 * scale
    await render(`${folder}/ic_launcher_foreground.png`, canvas, canvas, appIconSvg('maskable', 78 * scale), ICON_BACKGROUND)
  }
  for (const folder of readdirSync(RES).filter((name) => name.startsWith('drawable'))) {
    const path = `${RES}/${folder}/splash.png`
    let header: Buffer
    try {
      header = readFileSync(path)
    } catch {
      continue
    }
    const [width, height] = [header.readUInt32BE(16), header.readUInt32BE(20)]
    await render(path, width, height, appIconSvg('maskable', Math.round(Math.min(width, height) * 0.5)), ICON_BACKGROUND)
  }
} finally {
  await browser.close()
}
writeFileSync(`${RES}/values/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${ICON_BACKGROUND}</color>\n</resources>\n`)
console.log('· iconos y arranque de Android')
