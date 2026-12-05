# Spec 067 — Estrellas de dificultad (★2 y ★3)

Origen: `docs/ideas/opciones-de-contenido.md`, opción 1.

## Historias

- **US1 — Jugar una etapa con estrellas.** En el detalle de una etapa ganada de los capítulos 1 a 3 aparecen ★2 y ★3. ★2 tiene enemigos ×1,3 sobre la fuerza del arco; ★3, ×1,6 y un 15 % más rápidos. ★3 pide haber ganado ★2.
- **US2 — Apartado «Estrellas» en Retos.** Lista las etapas ganadas de cada capítulo con sus estrellas y el total.
- **US3 — Premio.** La primera victoria de cada estrella da Monedas (premio de la etapa × estrella) y NP (2 en ★2, 5 en ★3). Repetir no da premio. «Siguiente» lleva a ★3 y después a ★2 de la etapa siguiente.

## Requisitos

- **FR-001**: Son etapas de modo `modo:estrella:<etapa>:<2|3>`. No tocan la campaña, el tesoro ni el gato de la primera victoria.
- **FR-002**: La mejor estrella por etapa se guarda en `modes.stars`.
- **FR-003**: Al terminar se vuelve al mapa, no a Retos.
