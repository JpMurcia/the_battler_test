import { createContext, useContext } from 'react'
import type { RarityType } from '../data/cats'
import { useLocale } from '../i18n/useTranslation'
import { ACTIVE_BRAND, fillBrand, type BrandText } from './brandConfig'

export const BrandContext = createContext(ACTIVE_BRAND)

export function useBrand() {
  const brand = useContext(BrandContext)
  const locale = useLocale()
  const text = (value: BrandText) => value[locale] ?? value.es
  return { brand, text, rarity: (r: RarityType) => text(brand.rarities[r]), fill: (s: string) => fillBrand(s, brand, text) }
}
