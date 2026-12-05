# Plan: 060 — Capítulo 2

## Decisiones

1. **Reutilizar el recorrido del Capítulo 1** (como hace el juego de referencia con sus capítulos): sin arte nuevo, que requiere hoja aprobada. Lo que cambia es la fuerza y la recompensa.
2. **Generar, no copiar a mano**: `IMPERIO_CAP2_LEVELS = IMPERIO_CAP1_LEVELS.map(...)`, así cualquier reajuste del Capítulo 1 se hereda.
3. **Fuerza por arco**: `enemyStrengthMultiplier` ya escala vida y daño enemigos en `simulation.ts`; no se toca el motor.
4. **Afinado con la simulación de la 051** (`playStage` con equipo y nivel explícitos). Resultados de la sonda a ×1,5 con el equipo final del Capítulo 1: 1–33 ganan a nivel 15; 34, 37 y 40 piden 20; el jefe pide 30. A ×2 la etapa 16 no se gana a ningún nivel.
5. **Desbloqueo**: `unlockNextLevel` usa el índice en `LEVELS`; las partidas que ya vencieron al jefe del Capítulo 1 encuentran abierta la etapa 1 del Capítulo 2 sin migración.
6. **Fondo**: `ciudadela` (el Capítulo 1 usa `marcas`; los eventos, `cielo`).
