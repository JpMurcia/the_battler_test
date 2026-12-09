# Plan 077
- `src/data/cannonPowers.ts`: poderes y cifras; `public/ui/cannon/*.svg`: dibujos.
- `src/screens/battle/Cannon.tsx` (control + estela), `useEquippedPower.ts`, `PausePanel.tsx` nuevo.
- `HudReadouts.tsx`: lecturas con nombre, energía en ficha; `battle.css`: rejilla `cannon | deploy | energy`.
- Claves i18n `cannon.*` y `pause.*`. Pruebas: `tests/unit/battle/cannonPause.test.tsx` y ajustes.
