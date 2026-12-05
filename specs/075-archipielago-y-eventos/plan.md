# Plan: 075

- Datos: `cats.ts` (10 enemigos, con la Calabacita), `levels.ts` (`ARCHIPIELAGO_LEVELS`, plantilla por tramos de 8), `sagaArcs.ts`, `treasureSets.ts`, `events.ts` (dos eventos con enemigo nuevo y la Nieve de Cascabel).
- Arte: `enemiesSea.ts` traduce la hoja a `EnemySpec` reflejando el dibujo (la hoja mira a la izquierda; los enemigos del juego, a la derecha). Encuadres con `scripts/art/cat-boxes.mjs`.
- Mapa: `worldModel.ts` da lugares por región; `WorldArt.tsx` añade `faro` y `barco`.
- Pruebas: `tests/unit/archipelago/archipelago.test.ts` (datos, desbloqueo, simulación).
