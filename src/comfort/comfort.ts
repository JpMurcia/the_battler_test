/**
 * specs/082-comodidad-y-accesibilidad: preferencias de comodidad por jugador. Se guardan como campos opcionales de
 * la fila `settings` (sin migración de Dexie); los ausentes, en partidas o copias antiguas, toman estos valores.
 */
export const TEXT_SCALES = [1, 1.15, 1.3] as const
export type TextScale = (typeof TEXT_SCALES)[number]
export type BattleSpeed = 1 | 2

export interface ComfortSettings {
  textScale?: TextScale
  reduceMotion?: boolean
  haptics?: boolean
  battleSpeed?: BattleSpeed
  /** specs/083: último zoom de la cámara de batalla (1–2); sin él, según el alto de la pantalla. */
  battleZoom?: number
}

export type ResolvedComfort = Required<Omit<ComfortSettings, 'battleZoom'>> & Pick<ComfortSettings, 'battleZoom'>

export const COMFORT_DEFAULTS: ResolvedComfort = {
  textScale: 1,
  reduceMotion: false,
  haptics: true,
  battleSpeed: 1,
}

export function resolveComfort(settings: ComfortSettings | undefined): ResolvedComfort {
  const textScale = TEXT_SCALES.includes(settings?.textScale as TextScale) ? (settings!.textScale as TextScale) : COMFORT_DEFAULTS.textScale
  return {
    textScale,
    reduceMotion: settings?.reduceMotion ?? COMFORT_DEFAULTS.reduceMotion,
    haptics: settings?.haptics ?? COMFORT_DEFAULTS.haptics,
    battleSpeed: settings?.battleSpeed === 2 ? 2 : 1,
    battleZoom: typeof settings?.battleZoom === 'number' && Number.isFinite(settings.battleZoom) ? settings.battleZoom : undefined,
  }
}
