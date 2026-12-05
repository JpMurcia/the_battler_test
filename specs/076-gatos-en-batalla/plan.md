# Plan: 076

1. `src/game/graphics/layout.ts`:
   - `getBattleVisualScale` añade el mínimo para pantallas bajas (FR-001).
   - Nueva `getBaseVisualScale` con el tope sobre el carril (FR-002).
   - `LANE_Y_FRACTION` pasa a 0,68.
2. `BaseTower.tsx` usa `getBaseVisualScale`.
3. Nuevo `src/state/battleCatStats.ts`, con `getBattleCatLoadout`, sacado de `deployUnit` sin cambiar el orden en que se anteponen Ototo y los talentos. `useGameStore.deployUnit` lo usa (FR-005).
4. Nuevo `src/screens/battle/UnitInfo.tsx`, la ficha (FR-003). `DeployBar` añade la barra que se llena al mantener pulsado y el sonido (FR-004).
5. Textos en cuatro idiomas: `attack.desc.*` y `battle.melee`.
6. Pruebas:
   - `tests/unit/game/layout.test.ts`: pantallas bajas y bases.
   - `tests/unit/battle/unitInfo.test.tsx`: ficha y cifras iguales a las del despliegue.
