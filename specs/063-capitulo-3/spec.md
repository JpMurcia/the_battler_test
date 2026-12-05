# Feature Specification: Capítulo 3

**Feature Branch**: `master`
**Created**: 2026-12-04
**Status**: Implementada (2026-12-04)
**Input**: README «Qué falta», punto 4 («si se quiere, un Capítulo 3 con la misma fórmula»): «Más capítulos»

El motor no cambia. Dexie no cambia: las etapas y tesoros nuevos son datos; el desbloqueo sigue el índice de `LEVELS`.

## Historias

### US1 — Jugar el Capítulo 3 (P1)

1. **Dado** que gana el jefe del Capítulo 2, **entonces** se abre la etapa 1 del Capítulo 3, con su pestaña en el mapa y su saga en el lobby.
2. **Dado** el Capítulo 3, **entonces** son las mismas 48 etapas con enemigos ×1,8, bases enemigas ×1,5 y recompensas ×2 respecto del Capítulo 1, 48 tesoros nuevos y su set (+10 % monedas).

### US2 — Poder ganarlo (P1)

1. **Dado** que completa el Capítulo 2, **entonces** el tope de nivel sube de 30 a 40.
2. Con el equipo de la `060`, las etapas 1–47 se ganan a nivel 25 y el jefe a nivel 40.

## Requisitos

- **FR-001**: `IMPERIO_CAP3_LEVELS` se genera desde el Capítulo 1, igual que el 2.
- **FR-002**: Base ×1,5, recompensas ×2, energía +4, dificultad +24, sin desbloqueos de gatos.
- **FR-003**: Arco `arco-imperio-de-los-gatos-cap3` con `enemyStrengthMultiplier` 1,8 y La Máscara de jefe.
- **FR-004**: Set de 48 tesoros con +10 % de monedas.
- **FR-005**: Afinado por simulación (`tests/unit/chapter3`); más difícil que el Capítulo 2.
- **FR-006**: Nuevo escalón de tope: Capítulo 2 → 40.
- **FR-007**: Textos en los cuatro idiomas; pruebas, tipos y lint en verde; `src/engine` sin cambios.
