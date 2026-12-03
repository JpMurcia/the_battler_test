import type { RarityType } from '../data/cats'
import type { Locale } from '../i18n/translations'

/** specs/046 (FR-010). Texto de marca: español obligatorio, el resto con respaldo a español. */
export type BrandText = { es: string } & Partial<Record<Exclude<Locale, 'es'>, string>>

export interface BrandConfig {
  id: string
  gameName: BrandText
  subtitle: BrandText
  currencies: { coin: BrandText; xp: BrandText; np: BrandText }
  sections: { base: BrandText; expedition: BrandText; workshop: BrandText; capsule: BrandText; combos: BrandText }
  rarities: Record<RarityType, BrandText>
}

const DEFAULT_RARITIES: Record<RarityType, BrandText> = {
  Normal: { es: 'Normal' },
  Especial: { es: 'Especial' },
  Raro: { es: 'Raro' },
  Superraro: { es: 'Superraro' },
  Megarraro: { es: 'Megarraro' },
  Legendario: { es: 'Legendario' },
  Colaboración: { es: 'Colaboración' },
}

const classic: BrandConfig = {
  id: 'classic',
  gameName: { es: 'Battle Cats Web' },
  subtitle: { es: 'Defensa felina por carriles' },
  currencies: { coin: { es: 'Moneda' }, xp: { es: 'XP' }, np: { es: 'NP' } },
  sections: { base: { es: 'Base de Gatos' }, expedition: { es: 'Gamatoto' }, workshop: { es: 'Cuerpo Ototo' }, capsule: { es: 'Cápsula de Gatos' }, combos: { es: 'Cat Combos' } },
  rarities: DEFAULT_RARITIES,
}

const zarpaReal: BrandConfig = {
  id: 'zarpa-real',
  gameName: { es: 'Zarpa Real' },
  subtitle: { es: 'Crónicas de la ciudadela felina' },
  currencies: { coin: { es: 'Monedas' }, xp: { es: 'Monedas' }, np: { es: 'Esencia' } },
  sections: { base: { es: 'Ciudadela' }, expedition: { es: 'Expedición' }, workshop: { es: 'Taller' }, capsule: { es: 'Cápsula' }, combos: { es: 'Combos felinos' } },
  rarities: DEFAULT_RARITIES,
}

export const BRANDS = { classic, zarpaReal }

/** Único valor que hay que cambiar para cambiar de marca. */
export const ACTIVE_BRAND: BrandConfig = BRANDS.classic

/**
 * Textos de contenido (p. ej. noticias) escritos con los nombres de `classic`: los cambia por los de la marca activa.
 * Con `classic` devuelve el texto tal cual.
 */
export function fillBrand(text: string, brand: BrandConfig, resolve: (t: BrandText) => string): string {
  if (brand === classic) return text
  const from = { ...classic.currencies, ...classic.sections }
  const to = { ...brand.currencies, ...brand.sections }
  return (Object.keys(from) as (keyof typeof from)[]).reduce((out, key) => {
    const word = new RegExp(`(?<![\\p{L}])${from[key].es}(?![\\p{L}])`, 'gu')
    return out.replace(word, () => resolve(to[key]))
  }, text)
}
