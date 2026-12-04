/** Iconos ilustrados propios (public/ui, salidos del prototipo aprobado). Decorativos: el texto los nombra. */
export type UiIconName =
  | 'shop' | 'festival' | 'expedition' | 'missions' | 'prep' | 'heroes' | 'capsule' | 'treasures' | 'storage'
  | 'boot' | 'flask' | 'radar' | 'evo' | 'coin' | 'flag' | 'swords' | 'hour' | 'heart' | 'target' | 'burst'
  | 'book' | 'photo' | 'chart' | 'up' | 'star' | 'teapot' | 'plate' | 'key' | 'bell' | 'cup' | 'ring' | 'crown' | 'lock'
  | 'brick' | 'tent' | 'cannon' | 'news' | 'medal' | 'redo' | 'leave' | 'play'

export function UiIcon({ name, size = 32 }: { name: UiIconName; size?: number }) {
  return <img className="ui-icon" src={`/ui/${name}.svg`} width={size} height={size} alt="" />
}
