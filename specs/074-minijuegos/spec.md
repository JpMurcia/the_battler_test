# Spec 074 — Minijuegos: Cinta, Puzles y Tablero

Origen: `docs/ideas/opciones-de-contenido.md`, opciones 11, 12 y 13.

## Historias

- **US1 — Cinta transportadora.** Hay 6 etapas en orden.
  - No hay energía: cada 4 s llega un gato al azar de 8 posibles, hasta 5 en la cinta. Tocarlo lo despliega gratis y sin espera.
  - Los gatos tienen un nivel fijo que sube con la etapa.
  - La primera victoria paga 800 Monedas y 30 créditos.
- **US2 — Puzles felinos.** Hay 20 puzles, cada uno abierto por el anterior.
  - Equipo fijo de 4 (siempre un muro y un atacante fuerte), con energía llena y sin cañón. Los pares limitan a 4 gatos a la vez.
  - Las estrellas dependen de la base que quede: ≥ 90 % da 3 y ≥ 50 % da 2.
  - Mejorar paga 100 Monedas por estrella nueva, y 1 NP al llegar a 3.
- **US3 — Tablero.**
  - Cada victoria, de campaña o de modo, da un dado (máximo 10).
  - Tirar avanza por 20 casillas con premio, y algunas dan un dado extra.
  - Cada vuelta da 50 créditos.

## Requisitos

- **FR-001**: Los ids son `modo:cinta:<n>` y `modo:puzle:<n>`. La Cinta usa las reglas `conveyor` y `fixedTeam` de la 066. El Tablero solo es interfaz y `modes.board`.
- **FR-002**: Las etapas de modo heredan el descuento de despliegue del arco de su etapa base (`Level.costMultiplier`). Antes, los gatos costaban de más en todos los modos.
- **FR-003**: Con juego automático (`tests/unit/modes/minigamesBalance.test.ts`), las 26 etapas se ganan en alguna de 3 semillas.
