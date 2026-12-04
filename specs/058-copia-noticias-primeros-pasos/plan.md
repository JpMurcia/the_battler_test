# Plan: 058 — Copia de seguridad, noticias y primeros pasos

## Decisiones

1. **Copia = volcado de Dexie a JSON.** `db.tables` da las 19 tablas; se exporta `{ format, version: 1, dbVersion: db.verno, exportedAt, tables }`. Sin librerías nuevas (`dexie-export-import` añadiría peso por algo que caben en 80 líneas).
2. **Validar en una función pura** (`parseSave`) que devuelve `{ ok: true, save } | { ok: false, reason }`. Las razones (`notSave`, `newer`, `damaged`) se traducen en la UI.
3. **Importar en una transacción** `rw` sobre todas las tablas: `clear()` + `bulkPut()`. Luego `hydrate()`, que ya rellena lo ausente con `ensureDefaultProfile`.
4. **Descarga** con `Blob` + `<a download>`; funciona en Chrome Android y Safari iOS. La carga usa `<input type="file" accept="application/json,.json">`.
5. **Noticias**: se quita la del reskin neón y se añaden ocho, una por hito (lobby y temas, galería, personajes, balance, idiomas, sonido, torres, instalación) más la de esta spec. Fechas de los commits.
6. **Guía**: `settings.tutorial = { done: string[]; hidden?: boolean; battleTipsSeen?: boolean }`. `DEFAULT_SETTINGS` de `src/db` lo incluye, así que solo lo tienen las partidas creadas desde ahora (FR-007) sin migración. `resolveFirstSteps` y `shouldShowGuide`/`shouldShowBattleTips` son puras y se prueban aparte.
7. **Ubicación**: la guía va en la columna central del lobby, sobre la placa del héroe, como tarjeta de vidrio compacta (un paso a la vez + progreso 1/3). Los consejos de batalla son un `PanelOverlay compact` que pausa con `setPaused(true)`; la pausa normal no se muestra mientras están abiertos.
8. **Ajustes**: la `draft` de `SettingsScreen` se aplica entera; «Repetir la guía» escribe el store y la `draft` a la vez para que «Aplicar» no lo deshaga.

## Riesgos

- Importar una copia con filas de un esquema viejo: los campos que faltan ya se toleran al leer (patrón de campos opcionales de todo `src/db`).
- Lobby a 844×390: la tarjeta debe caber sin tapar la placa ni el dock; en alturas ≤ 420 px se muestra en una sola línea.
