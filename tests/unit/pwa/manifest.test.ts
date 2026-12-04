import indexHtml from '../../../index.html?raw'
import { APP_MANIFEST } from '../../../src/pwa/manifest'

/** Archivos de `public/`, para comprobar que los iconos del manifiesto existen. */
const publicFiles = Object.keys(import.meta.glob('/public/**/*.{png,svg}'))

/** specs/057: el juego no pide nada a otros sitios al abrir (FR-002, SC-003). */
describe('index.html (specs/057)', () => {
  it('no enlaza ningún recurso externo', () => {
    const links = [...indexHtml.matchAll(/\b(?:href|src)="([^"]+)"/g)].map((match) => match[1])
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) expect(link).not.toMatch(/^(?:https?:)?\/\//)
  })

  it('pinta el fondo del juego desde el primer fotograma', () => {
    expect(indexHtml).toMatch(/html\s*\{\s*background:\s*#14233f/)
  })

  it('lleva las metas e iconos de instalación de iPhone y Android', () => {
    for (const meta of [
      '<meta name="theme-color" content="#14233f"',
      '<meta name="mobile-web-app-capable" content="yes"',
      '<meta name="apple-mobile-web-app-capable" content="yes"',
      '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"',
      '<meta name="apple-mobile-web-app-title" content="Battle Cats"',
      '<link rel="icon" href="/favicon.svg" type="image/svg+xml"',
      '<link rel="apple-touch-icon" href="/icons/apple-touch-icon-180.png"',
    ])
      expect(indexHtml).toContain(meta)
    expect(publicFiles).toEqual(expect.arrayContaining(['/public/favicon.svg', '/public/icons/apple-touch-icon-180.png']))
  })
})

describe('manifiesto (specs/057 contracts/manifest.md)', () => {
  it('abre a pantalla completa, en cualquier orientación y con los colores del juego', () => {
    expect(APP_MANIFEST).toMatchObject({
      id: '/',
      start_url: '/',
      scope: '/',
      name: 'Battle Cats Web',
      display: 'standalone',
      display_override: ['fullscreen'],
      orientation: 'any',
      background_color: '#14233f',
      theme_color: '#14233f',
    })
    expect(APP_MANIFEST.short_name.length).toBeLessThanOrEqual(12)
  })

  it('trae iconos de 192 y 512, uno «maskable», y todos existen', () => {
    const icons = APP_MANIFEST.icons
    expect(icons.some((icon) => icon.sizes === '192x192' && icon.purpose === 'any')).toBe(true)
    expect(icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'any')).toBe(true)
    expect(icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'maskable')).toBe(true)
    for (const icon of icons) expect(publicFiles).toContain(`/public/${icon.src}`)
  })
})
