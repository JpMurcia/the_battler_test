# Spec 073 — Travesía (roguelite)

Origen: `docs/ideas/opciones-de-contenido.md`, opción 10. En pantalla se llama «Travesía» para no confundirla con la expedición de Gamatoto.

## Historias

- **US1 — Recorrido.** «Empezar travesía» crea un recorrido de 8 etapas del Capítulo 1, una por cada tramo de 6 y sorteadas con una semilla. Los enemigos ganan un 5 % por etapa. Solo la primera cuesta energía (15).
- **US2 — Bendiciones.** Tras cada victoria se elige 1 de 3 bendiciones (sin repetir), que duran hasta el final. Todas son reglas de la 066 a favor del jugador: daño, vida, energía, energía llena, cañón, muralla, enemigos más lentos o más débiles.
- **US3 — Fin.** Perder termina la travesía.
  - Cada etapa ganada paga 300 × etapa Monedas.
  - La 8.ª paga 3.000 Monedas, 5 NP y 150 créditos.
  - Se guarda la mejor marca. Se puede abandonar.

## Requisitos

- **FR-001**: El id es `modo:expedicion:<semilla>:<etapa>:<bendiciones>`. La etapa sale entera del id. Solo se puede jugar la etapa del recorrido guardado en `modes.expedition`.
