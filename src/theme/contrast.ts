/** WCAG 2.x: contraste entre colores hex o rgb(a). Lo usan los tests para hacer cumplir FR-008. */
export interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

export function parseColor(value: string): Rgba {
  const hex = /^#([0-9a-f]{6})$/i.exec(value.trim())
  if (hex) {
    const n = Number.parseInt(hex[1], 16)
    return { r: n >> 16, g: (n >> 8) & 0xff, b: n & 0xff, a: 1 }
  }
  const parts = /^rgba?\(([^)]+)\)$/i.exec(value.trim())?.[1].split(',').map(Number)
  if (!parts || parts.length < 3 || parts.some(Number.isNaN)) throw new Error(`Color no soportado: ${value}`)
  return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 }
}

/** Compone un color (quizá translúcido) sobre un fondo opaco. */
export function over(top: Rgba, bottom: Rgba): Rgba {
  const mix = (t: number, b: number) => t * top.a + b * (1 - top.a)
  return { r: mix(top.r, bottom.r), g: mix(top.g, bottom.g), b: mix(top.b, bottom.b), a: 1 }
}

function luminance({ r, g, b }: Rgba): number {
  const channel = (c: number) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrastRatio(a: Rgba, b: Rgba): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
