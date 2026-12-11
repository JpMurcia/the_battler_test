#!/usr/bin/env node
/** specs/043. Recalcula `src/game/cats/catBoxes.ts`: el encuadre de cada retrato, medido sobre sus píxeles. */
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { CAT_ART, CAT_FORM_ART, composeCat } from '../../src/game/cats/catArt.ts'

const VIEW = { x: -100, y: -120, width: 660, height: 460 }
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'msedge' }))
const page = await browser.newPage()
const measure = async (parts) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${VIEW.width}" height="${VIEW.height}" viewBox="${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}">${composeCat({ parts })}</svg>`
  return page.evaluate(async ({ svg, VIEW }) => {
    const image = new Image()
    image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`
    await image.decode()
    const canvas = Object.assign(document.createElement('canvas'), { width: VIEW.width, height: VIEW.height })
    const pen = canvas.getContext('2d')
    pen.drawImage(image, 0, 0)
    const { data } = pen.getImageData(0, 0, VIEW.width, VIEW.height)
    let [left, top, right, bottom] = [VIEW.width, VIEW.height, 0, 0]
    for (let i = 3; i < data.length; i += 4) {
      if (!data[i]) continue
      const x = ((i - 3) / 4) % VIEW.width
      const y = Math.floor((i - 3) / 4 / VIEW.width)
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, y)
      bottom = Math.max(bottom, y)
    }
    return [VIEW.x + left - 3, VIEW.y + top - 3, right - left + 7, bottom - top + 7]
  }, { svg, VIEW })
}

const lines = []
const heads = []
for (const [key, art] of Object.entries({ ...CAT_ART, ...CAT_FORM_ART })) {
  lines.push(`  '${key}': [${(await measure(art.parts)).join(', ')}],`)
  // specs/081: encuadre cuadrado del rostro (solo la pieza de la cabeza), para los iconos.
  const head = art.parts.filter((part) => part.id === 'head')
  if (!head.length) continue
  const [x, y, w, h] = await measure(head)
  const side = Math.max(w, h)
  heads.push(`  '${key}': [${x - Math.round((side - w) / 2)}, ${y - Math.round((side - h) / 2)}, ${side}, ${side}],`)
}
await browser.close()
writeFileSync('src/game/cats/catBoxes.ts', `/** Generado por \`scripts/art/cat-boxes.mjs\`: [x, y, ancho, alto] del dibujo con su contorno. */\nexport const CAT_VIEW_BOX: Record<string, [number, number, number, number]> = {\n${lines.join('\n')}\n}\n\n/** specs/081: encuadre cuadrado del rostro. */\nexport const CAT_HEAD_BOX: Record<string, [number, number, number, number]> = {\n${heads.join('\n')}\n}\n`)
