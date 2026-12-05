# Feature Specification: Capítulo 2 de Imperio de los Gatos

**Feature Branch**: `master`
**Created**: 2026-12-04
**Status**: Implementada (2026-12-04)
**Input**: README «Qué falta», punto «Contenido» (solo existe el Capítulo 1): «Más capítulos»

El motor no cambia. Dexie no cambia: el progreso de etapas ya es por índice en `LEVELS` y por id.

## Problema de partida

Tras vencer al jefe del Capítulo 1 no queda nada que jugar: el tope de nivel 30 y los talentos no tienen dónde usarse.

## Historias

### US1 — Seguir la campaña (P1)

1. **Dado** un jugador que vence la etapa 48 del Capítulo 1, **entonces** se abre la etapa 1 del Capítulo 2, en su propia pestaña del mapa y su propia saga en el lobby.
2. Las 48 etapas repiten el recorrido del Capítulo 1 con enemigos 1,5 veces más fuertes, bases enemigas un 25 % mayores, recompensas un 50 % mayores y 2 de energía de misión más.
3. La etapa 48 vuelve a tener a La Máscara como jefe, con su escudo.

### US2 — Tesoros del Capítulo 2 (P2)

1. Cada etapa da un tesoro propio; los 48 forman el set «Imperio de los Gatos — Capítulo 2», que acelera la energía de batalla un 10 %.

## Requisitos

- **FR-001**: Las etapas del Capítulo 2 van en `LEVELS` justo después de la 48 del Capítulo 1, así que se desbloquean con la regla de siempre.
- **FR-002**: Se generan desde las del Capítulo 1: misma oleada, posición, objetos y recorrido; `enemyBaseHp` ×1,25, `currencyReward` ×1,5, `energyCost` +2, dificultad +12. Sin `firstVictoryUnlockCatId` (todos los gatos ya salen en el Capítulo 1).
- **FR-003**: Arco `arco-imperio-de-los-gatos-cap2` con `enemyStrengthMultiplier` 1,5 (`IMPERIO_CAP2_ENEMY_STRENGTH`), `costMultiplier` 0,67 y jefe en la 48. Sin recompensa de gatos ni subida de tope.
- **FR-004**: 48 tesoros nuevos y su set.
- **FR-005**: Simulación (`tests/unit/chapter2`): con el equipo con que se termina el Capítulo 1, sus 5 principales a nivel 15 ganan las etapas 1–33, a nivel 20 las 34–47 y a nivel 30 el jefe; el jefe no cae a nivel 25.
- **FR-006**: Nombres de capítulo, arco y set en los cuatro idiomas; el fondo del mapa distinto del Capítulo 1.
- **FR-007**: Pruebas, tipos y lint en verde; `src/engine` sin cambios.

## Fuera de alcance

- Enemigos o gatos nuevos (necesitan dibujo y hoja aprobada).
- Un Capítulo 3, nuevos fondos de mapa y subir el tope de nivel.

## Decisiones

- Se probó ×2: deja muros que no se ganan ni a nivel 30 (etapa 16) y etapas triviales, porque el multiplicador es por arco. ×1,5 da una subida limpia: 15 → 20 → 30.

## Dónde está cada cosa

| Pieza | Archivo |
|---|---|
| Etapas | `src/data/levels.ts` (`IMPERIO_CAP2_LEVELS`) |
| Arco y fuerza de enemigos | `src/data/sagaArcs.ts` |
| Set de tesoros | `src/data/treasureSets.ts` |
| Pestaña, saga y fondo | `src/screens/lobby/sagas.ts`, `src/screens/map/mapModel.ts` |
| Textos | `src/i18n/content.ts` |
| Pruebas y simulación | `tests/unit/chapter2/chapter2.test.ts` |
