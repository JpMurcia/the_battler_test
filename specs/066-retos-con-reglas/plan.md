# Plan 066

- `src/data/stageRules.ts`: tipo `StageRules`, `getRuleDeployBlock`, `describeRules`, `RULE_POOL` (con bonificación de puntos para la Arena, 070) y `mergeRules`.
- `src/data/modes/`: ids de modo, progreso (`ModesProgress`, fechas locales, azar con semilla), Reto del día y `resolveModeStage` con constructores registrables.
- Motor (`src/engine/simulation.ts`): resuelve con `resolveLevel` y lee los nuevos campos opcionales de `SimState`.
- `useGameStore.startLevel` aplica las reglas de base, energía y cañón. `deployUnit` comprueba los bloqueos, el equipo fijo y la cinta (074).
- `useMetaStore`: estado `modes` con `updateModes` y `grantRewards`.
- `battleRewards`: las etapas de modo no marcan la campaña. Cada handler otorga y devuelve notas para el resultado. Las derrotas de modo también se registran (`recordDefeat`).
- UI en `src/screens/challenges/`: `ChallengesScreen` (pantalla `Challenges`), `ModeStageCard`, `RulesList` y `DailyTab`. Botón en `QuickRail`. Reglas y reloj en el HUD. Notas y «Volver a Retos» en el resultado.
