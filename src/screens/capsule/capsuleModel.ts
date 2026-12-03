import { CATS, type RarityType } from '../../data/cats'
import { GACHA_POOL, type GachaBanner } from '../../data/gacha'
import type { BackdropId } from '../../game/lobby/backdrops'

export interface CapsuleRow {
  id?: number
  catId: string
  rarity: RarityType
}

export type CapsuleOutcome = 'activated' | 'exchanged'

export const RARITY_RANK: Record<RarityType, number> = { Normal: 0, Especial: 0, Colaboración: 0, Raro: 0, Superraro: 1, Megarraro: 2, Legendario: 3 }

export const catNameOf = (catId: string): string => CATS.find((cat) => cat.id === catId)?.name ?? catId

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

const LOOK: Record<string, { backdrop: BackdropId; offset: number }> = {
  uberfest: { backdrop: 'cielo', offset: 0 },
  epicfest: { backdrop: 'marcas', offset: 1 },
  estandar: { backdrop: 'ciudadela', offset: 3 },
}

export const bannerBackdrop = (banner: GachaBanner): BackdropId => LOOK[banner.id]?.backdrop ?? 'ciudadela'

/** Hasta 3 personajes de las rarezas más altas del propio banner; el primero, el principal (FR-001). */
export function featuredOf(banner: GachaBanner): { catId: string; rarity: RarityType }[] {
  const offset = LOOK[banner.id]?.offset ?? 0
  const all = [...banner.odds]
    .sort((a, b) => RARITY_RANK[b.rarity] - RARITY_RANK[a.rarity])
    .flatMap(({ rarity }) => {
      const pool = GACHA_POOL[rarity]
      return pool.map((_unused, index) => ({ catId: pool[(index + offset) % pool.length], rarity }))
    })
  return all.slice(0, 3)
}
