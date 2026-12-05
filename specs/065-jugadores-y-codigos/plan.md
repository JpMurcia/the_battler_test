# Plan 065

- `src/players/playerRegistry.ts`: lista de jugadores, jugador actual y nombre de su base (funciones puras sobre un `FlagStore`, como `persistStorage`). `src/db/index.ts` abre la base del jugador actual.
- **Justificación (Constitución § V y VII):** la Constitución descarta cuentas remotas. Estos son perfiles locales sin servidor. El índice va en `localStorage` porque debe leerse de forma síncrona antes de abrir Dexie; el progreso sigue en Dexie.
- `src/data/redeemCodes.ts`: códigos con hash, premios y caducidad; `checkCode` con `crypto.subtle`. `useMetaStore.redeemCode` aplica los premios y escribe de inmediato.
- UI en `src/screens/players/`: `CreatePlayerCard`, `PlayerPicker`, `PlayerBadge`, `RedeemCodeSection`; integración en `TitleScreen`, `SettingsScreen` y `PlayerProfilePanel`.
- Cambiar de jugador recarga la página (la base se elige al cargar).
