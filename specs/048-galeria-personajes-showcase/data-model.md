# Data Model

- `UnitPresentation { quote, origin, lore: string[], scenes: Scene[], variants?, extraTags? }`
- `Scene { id, title, kind: image|animation|comic, level, panels: ScenePanel[] }`
- `ScenePanel { backdrop, cast, text, image? }`
- Apertura: aliado `nivel >= level` (sin plus); enemigo encontrado.
- `SettingsRow.seenScenes?: string[]` (`id` = `<unidad>/<n>`).
