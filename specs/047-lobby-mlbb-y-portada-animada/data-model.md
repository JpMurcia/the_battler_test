# Data Model: Lobby y portada animada

## Preferencias (persistidas)

```ts
interface LobbyPreferences {
  mode?: 'hero' | 'diorama'   // por defecto 'hero'
  heroCatId?: string
  backdropId?: string
  regionId?: string
}
// SettingsRow y MetaSettings: lobby?: LobbyPreferences
```

Escritura: `updateSettings({ lobby: { ...actual, ...cambio } })`. El borrador de Ajustes parte del valor guardado, así que aplicarlo no la pierde.

`resolveLobby(prefs, { ownedCats, activeTeamCatIds, regions })` es puro y siempre devuelve un modo, un fondo y una región válidos:

| Campo | Válido si | Si no |
|---|---|---|
| mode | uno de los 2 | `hero` |
| heroCatId | gato obtenido | primero del equipo obtenido → primer obtenido → ninguno |
| backdropId | existe en el catálogo | `ciudadela` |
| regionId | existe en `LEVELS` | primera región |

## Sagas (derivadas)

`getLobbySagas(levels): { id; name; castCatIds }[]`. `castCatIds`: hasta 3 `catId` únicos de `enemyWave` con diseño conocido, en orden.

## Fondos

`Backdrop { id; nameKey; layers: { depth: number; shapes }[] }`, 3–4 capas; `depth` 0–1.

## Poses (puras)

- `getParallaxOffset(pointer, depth, reduced)`: −1..1 por eje, máximo 24 px × depth; `reduced` → 0.
- `getDriftPointer(seconds)`: puntero simulado para táctil.
- `getBreathPose(seconds, reduced)`, `getPokePose(elapsed, reduced)`.

## Efímero

Formación plegada (sesión; al inicio según ancho/alto) y pila de paneles. Nuevos `PanelId`: `Prep`, `LobbySettings`.

## Zonas → destinos

| Zona | Destinos |
|---|---|
| Superior | Perfil, Noticias, Ajustes, recursos (moneda, NP, energía) |
| Izquierda | Tienda, Evento/Festival (si activo → selección de nivel), Expedición, promoción de Cápsula |
| Centro | Modo, Héroe, Fondo |
| Derecha | Formación → Equipar; combos; taller |
| Inferior | Misiones, Preparación (Equipar, Mejorar, Taller), Personajes, Cápsula, Tesoros, Almacén |
| CTA | `<` ¡Batalla! `>` |
