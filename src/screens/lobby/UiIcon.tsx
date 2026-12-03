/** Iconos ilustrados propios (public/ui, salidos del prototipo aprobado). Decorativos: el texto los nombra. */
export type UiIconName = 'shop' | 'festival' | 'expedition' | 'missions' | 'prep' | 'heroes' | 'capsule' | 'treasures' | 'storage'

export function UiIcon({ name, size = 32 }: { name: UiIconName; size?: number }) {
  return <img className="ui-icon" src={`/ui/${name}.svg`} width={size} height={size} alt="" />
}
