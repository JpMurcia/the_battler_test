import { tn } from '../../i18n/content'
import { CATS, type RarityType } from '../../data/cats'
import { GACHA_POOL, type GachaBanner } from '../../data/gacha'

export interface CapsuleRow {
  id?: number
  catId: string
  rarity: RarityType
}

export type CapsuleOutcome = 'activated' | 'exchanged'

export const RARITY_RANK: Record<RarityType, number> = { Normal: 0, Especial: 0, Colaboración: 0, Raro: 0, Superraro: 1, Megarraro: 2, Legendario: 3 }

export const catNameOf = (catId: string): string => tn(CATS.find((cat) => cat.id === catId)?.name) ?? catId

export const topRarity = (rows: CapsuleRow[]): RarityType => rows.reduce<RarityType>((top, row) => (RARITY_RANK[row.rarity] > RARITY_RANK[top] ? row.rarity : top), 'Raro')

/** «¡NUEVO!» solo en la primera copia de un gato que ni se posee ni estaba pendiente (FR-007). */
export function markNew(rows: CapsuleRow[], ownedIds: readonly string[], pendingIds: readonly string[] = []): boolean[] {
  const seen = new Set([...ownedIds, ...pendingIds])
  return rows.map(({ catId }) => {
    const isNew = !seen.has(catId)
    seen.add(catId)
    return isNew
  })
}

const LOOK: Record<string, number> = {
  uberfest: 0,
  epicfest: 1,
  estandar: 3,
}

/**
 * Los principales que enseña la portada del banner. UBERFEST: todos los megarraros y legendarios (los legendarios,
 * en silueta: `secret`). El resto: sus 3 destacados. La lista completa queda en «Ver tasas».
 */
export function mainCastOf(banner: GachaBanner): { catId: string; rarity: RarityType; secret: boolean }[] {
  if (banner.id === 'uberfest') {
    return (['Megarraro', 'Legendario'] as const).flatMap((rarity) => GACHA_POOL[rarity].map((catId) => ({ catId, rarity, secret: rarity === 'Legendario' })))
  }
  return featuredOf(banner).map((entry) => ({ ...entry, secret: false }))
}

/** Hasta 3 personajes de las rarezas más altas del propio banner; el primero, el principal (FR-001). */
export function featuredOf(banner: GachaBanner): { catId: string; rarity: RarityType }[] {
  const offset = LOOK[banner.id] ?? 0
  const all = [...banner.odds]
    .sort((a, b) => RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity])
    .flatMap(({ rarity }) => {
      const pool = GACHA_POOL[rarity]
      return pool.map((_unused, index) => ({ catId: pool[(index + offset) % pool.length], rarity }))
    })
  return all.slice(0, 3)
}
