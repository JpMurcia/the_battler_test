# Spec 070 — Arena semanal y Supervivencia

Origen: `docs/ideas/opciones-de-contenido.md`, opciones 7 y 8.

## Historias

- **US1 — Arena.** Cada semana (de lunes a domingo, hora local) hay una etapa del Capítulo 1. El jugador elige riesgos de la lista de reglas, y cada uno suma un porcentaje de puntos.
  - Puntos = 1.000 × multiplicador × (0,5 + 0,5 × vida de base restante) × rapidez (de ×1,5 a ×0,5 en 5 minutos).
  - Cada victoria da puntos / 10 en Monedas.
  - Se guarda el récord de la semana.
- **US2 — Supervivencia.** Oleadas sin fin y base enemiga irrompible. Cada minuto entra un enemigo nuevo de la campaña y el intervalo baja de 5 s a 1,5 s.
  - Al perder se guarda el tiempo aguantado y se pagan 3 Monedas por segundo.
  - El HUD muestra el reloj en lugar de la base enemiga.
- **US3 — Ranking del dispositivo.** Arena (por semana) y Supervivencia tienen un ranking con los jugadores de este teléfono (065), con nombre y avatar.

## Requisitos

- **FR-001**: Los ids son `modo:arena:<lunes>:<reglas>` y `modo:supervivencia:1`. Las dos se abren con los Retos.
- **FR-002**: El ranking compartido va en `localStorage` (`battle-cats-web:rankings`) porque cada jugador tiene su propia base. Cada jugador guarda también su propio récord en `modes`.
