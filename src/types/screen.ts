export type Screen =
  | 'Title'
  | 'MainMenu'
  | 'LevelSelect'
  | 'Gacha'
  | 'Upgrade'
  | 'Team'
  | 'Battle'
  | 'Result'
  | 'Settings'
  | 'CatGuide'
  | 'EnemyGuide'
  | 'TreasureMenu'
  /** specs/066: modos fuera de la campaña. */
  | 'Challenges'

/** specs/026-navegacion-hub-mockup (data-model.md § Estado de UI). Independiente de `Screen` — el stack de
 * paneles superpuestos del Hub/Mapa de Etapas no participa del switch de vistas base de `App.tsx`. */
export type PanelId =
  | 'Equip'
  | 'Upgrade'
  | 'Gacha'
  | 'Library'
  /** specs/052. */
  | 'Storage'
  | 'Settings'
  | 'TreasureMenu'
  | 'PlayerProfile'
  | 'News'
  /** specs/033-misiones-catnip-challenges. */
  | 'Missions'
  /** specs/034-gamatoto. */
  | 'Gamatoto'
  /** specs/035-ototo-corps. */
  | 'OtotoCorps'
  /** specs/037-tienda. */
  | 'Shop'
  /** specs/047-lobby-mlbb-y-portada-animada. */
  | 'Prep'
  | 'LobbySettings'
  /** specs/053. */
  | 'Event'
