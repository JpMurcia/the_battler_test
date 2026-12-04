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
  Normal: { es: 'Normal', en: 'Normal', zh: '普通', fr: 'Normal' },
  Especial: { es: 'Especial', en: 'Special', zh: '特殊', fr: 'Spécial' },
  Raro: { es: 'Raro', en: 'Rare', zh: '稀有', fr: 'Rare' },
  Superraro: { es: 'Superraro', en: 'Super Rare', zh: '超稀有', fr: 'Super rare' },
  Megarraro: { es: 'Megarraro', en: 'Mega Rare', zh: '极稀有', fr: 'Méga rare' },
  Legendario: { es: 'Legendario', en: 'Legendary', zh: '传说', fr: 'Légendaire' },
  Colaboración: { es: 'Colaboración', en: 'Collab', zh: '联动', fr: 'Collab' },
}

const classic: BrandConfig = {
  id: 'classic',
  gameName: { es: 'Battle Cats Web' },
  subtitle: { es: 'Defensa felina por carriles', en: 'Feline lane defense', zh: '猫咪线路防守', fr: 'Défense féline en couloirs' },
  currencies: { coin: { es: 'Moneda', en: 'Coins', zh: '金币', fr: 'Pièces' }, xp: { es: 'XP' }, np: { es: 'NP' } },
  sections: {
    base: { es: 'Base de Gatos', en: 'Cat Base', zh: '猫咪基地', fr: 'Base des chats' },
    expedition: { es: 'Gamatoto' },
    workshop: { es: 'Cuerpo Ototo', en: 'Ototo Corps', zh: 'Ototo军团', fr: 'Corps Ototo' },
    capsule: { es: 'Cápsula de Gatos', en: 'Cat Capsule', zh: '猫咪扭蛋', fr: 'Capsule de chats' },
    combos: { es: 'Cat Combos' },
  },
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
  const from = { ...classic.currencies, ...classic.sections }
  const to = { ...brand.currencies, ...brand.sections }
  // specs/054: un texto que es justo un nombre de marca se traduce como tal.
  const exact = (Object.keys(from) as (keyof typeof from)[]).find((key) => from[key].es === text)
  if (exact) return resolve(to[exact])
  if (brand === classic) return text
  return (Object.keys(from) as (keyof typeof from)[]).reduce((out, key) => {
    const word = new RegExp(`(?<![\\p{L}])${from[key].es}(?![\\p{L}])`, 'gu')
    return out.replace(word, () => resolve(to[key]))
  }, text)
}
