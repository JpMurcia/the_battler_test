import type { UiIconName } from '../lobby/UiIcon'

/** Ilustración y fondo de cada objeto de batalla. */
export const ITEM_LOOK: Record<string, { icon: UiIconName; tile: string }> = {
  'speed-boost': { icon: 'boot', tile: 'peach' },
  'extra-energy': { icon: 'flask', tile: 'water' },
  'treasure-radar': { icon: 'radar', tile: 'straw' },
}
