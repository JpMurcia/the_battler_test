# Spec 069 — Premio por días seguidos y logros

Origen: `docs/ideas/opciones-de-contenido.md`, opción 3.

## Historias

- **US1 — Días seguidos.** En Retos → «Premios», cada día se cobra un premio. La racha dura 7 días con premios crecientes: el 7.º da 150 créditos de Cápsula. Si falta un día o se termina la semana, vuelve al día 1.
- **US2 — Logros.** Son escalones permanentes sobre lo que ya guarda la partida: etapas ganadas, gatos, evoluciones, tesoros, estrellas, piso de la torre y enemigos vistos. Cada uno muestra su progreso y se cobra a mano una vez.
- **US3 — Aviso.** El botón «Retos» del lobby muestra cuántos premios hay por cobrar.

## Requisitos

- **FR-001**: Se usan fechas locales. El estado se guarda en `modes.login` y `modes.achievementsClaimed`. No hay contadores nuevos.
