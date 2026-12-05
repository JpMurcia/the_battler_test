import type { KeyboardEvent } from 'react'
import type { Level } from '../../../data/levels'
import type { LevelState } from '../../../data/levelState'

/** specs/064 (US1). Cada capítulo es una estación del mismo mundo. */
export type Season = 'spring' | 'autumn' | 'winter' | 'summer'

const CHAPTER_SEASONS: Record<string, Season> = {
  'imperio-de-los-gatos-cap1': 'spring',
  'imperio-de-los-gatos-cap2': 'autumn',
  'imperio-de-los-gatos-cap3': 'winter',
  'imperio-de-los-gatos-cap4': 'summer', // specs/072
  'archipielago-de-verano': 'summer', // specs/075
}

/** Estación de una región, o `undefined` si se sigue mostrando con el mapa de nodos (FR-002). */
export const seasonOf = (region: string): Season | undefined => CHAPTER_SEASONS[region]

export const STAGES_PER_PLACE = 8

export type PlaceArt = 'puerto' | 'bosque' | 'dunas' | 'montes' | 'lata' | 'mascara' | 'faro' | 'barco'

/** Los seis lugares, en orden de viaje. Nombres originales; se traducen con `tn`. */
export const PLACES: readonly { art: PlaceArt; name: string }[] = [
  { art: 'puerto', name: 'Puerto Bigote' },
  { art: 'bosque', name: 'Bosque Ovillo' },
  { art: 'dunas', name: 'Dunas del Arenero' },
  { art: 'montes', name: 'Montes Cascabel' },
  { art: 'lata', name: 'Ciudad Lata' },
  { art: 'mascara', name: 'Fortaleza de la Máscara' },
]

/** specs/075. Lugares propios de una región; sin entrada, los seis del Imperio. */
const REGION_PLACES: Record<string, readonly { art: PlaceArt; name: string }[]> = {
  'archipielago-de-verano': [
    { art: 'faro', name: 'Faro Concha' },
    { art: 'puerto', name: 'Cala Espuma' },
    { art: 'dunas', name: 'Dunas Salinas' },
    { art: 'barco', name: 'Bahía del Ancla' },
  ],
}

export interface StageNode {
  level: Level
  /** Índice en `LEVELS`: el que decide el desbloqueo (specs/028 FR-008). */
  index: number
  state: LevelState
}

export type PlaceState = 'done' | 'current' | 'locked'

export interface WorldPlace {
  order: number
  art: PlaceArt
  name: string
  stages: StageNode[]
  completed: number
  state: PlaceState
  treasures: { obtained: number; total: number }
}

/** FR-001: tramos de 8 etapas en el orden de la región. Con 6 tramos, cada uno es su lugar; si hay otro número, se reparten en orden. */
export function buildPlaces(nodes: readonly StageNode[], obtainedTreasureIds: readonly string[], region = ''): WorldPlace[] {
  const list = REGION_PLACES[region] ?? PLACES
  const count = Math.ceil(nodes.length / STAGES_PER_PLACE)
  return Array.from({ length: count }, (_, order) => {
    const stages = nodes.slice(order * STAGES_PER_PLACE, (order + 1) * STAGES_PER_PLACE)
    const completed = stages.filter(({ state }) => state === 'completed').length
    const state: PlaceState = completed === stages.length ? 'done' : stages.some(({ state: s }) => s !== 'locked') ? 'current' : 'locked'
    const treasureIds = stages.flatMap(({ level }) => (level.treasureId ? [level.treasureId] : []))
    const place = list[order % list.length]
    return {
      order,
      art: place.art,
      name: place.name,
      stages,
      completed,
      state,
      treasures: { obtained: treasureIds.filter((id) => obtainedTreasureIds.includes(id)).length, total: treasureIds.length },
    }
  })
}

/** Lugar donde va el jugador: el primero en curso; si todo está hecho, el último; si nada está abierto, `-1`. */
export function currentPlaceIndex(places: readonly WorldPlace[]): number {
  const current = places.findIndex(({ state }) => state === 'current')
  if (current >= 0) return current
  return places.length > 0 && places.every(({ state }) => state === 'done') ? places.length - 1 : -1
}

/** Etapa a la que lleva «Continuar»: la primera abierta sin completar del lugar, o su última. */
export function nextStageOf(place: WorldPlace): StageNode | undefined {
  return place.stages.find(({ state }) => state === 'unlocked') ?? place.stages[place.stages.length - 1]
}

/** Teclado: Intro o Espacio activan un `<g role="button">` del SVG. */
export const activate = (fn: () => void) => (event: KeyboardEvent) => {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  fn()
}
