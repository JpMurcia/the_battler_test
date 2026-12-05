# Spec 066 — Retos con reglas y Reto del día

Origen: `docs/ideas/opciones-de-contenido.md`, opciones 5 y 6. El usuario pidió hacerlas todas («realiza todos», 2026-12-05).

## Historias

- **US1 — Reglas de etapa.** Una etapa puede llevar reglas que se combinan:
  - Despliegue: solo rareza X, coste máximo, máximo de gatos en el campo, cada gato una vez.
  - Base y cañón: sin cañón, base frágil (vida 1).
  - Energía: multiplicador de recarga, empezar con energía llena.
  - Enemigos: más rápidos o más fuertes.
  - Tus gatos: más o menos daño o vida.
  - Límite de tiempo: si no ganas antes, pierdes.

  Las reglas se ven antes de jugar y durante la batalla. Las cartas que una regla impide salen apagadas.
- **US2 — Reto del día.** Cada día, una de las 24 primeras etapas del capítulo 1, con dos reglas sorteadas por la fecha. Lo mismo para todos los jugadores del dispositivo. Ganarlo da 600 Monedas y 50 créditos de Cápsula una vez al día; se puede repetir sin premio.
- **US3 — Pantalla «Retos».** Desde el lobby (botón «Retos»), con un apartado por modo. Se desbloquea tras ganar 3 etapas de la campaña. Al terminar una etapa de modo, el resultado vuelve a «Retos».

## Requisitos

- **FR-001**: `Level.rules?: StageRules` es opcional. Sin reglas, ninguna etapa cambia.
- **FR-002**: Las etapas de modo son virtuales, con id `modo:<tipo>:<args>`. `resolveLevel` las construye y no tocan la campaña (ni `completedLevelIds` ni el desbloqueo).
- **FR-003**: El motor solo recibe enganches opcionales: fuerza y velocidad de enemigos, límite de tiempo y furia de jefes (071). Las fórmulas de combate no cambian.
- **FR-004**: El progreso de los modos va en una tabla Dexie nueva (`modes`, versión 16). No hay migración de las tablas existentes.
- **FR-005**: Cada modo define qué pasa al entrar, al ganar y al perder en `src/state/modeHandlers.ts`.
- **FR-006**: Textos en cuatro idiomas; tokens `--ui-*`/`--bc-*`; sin repintados por fotograma (el reloj se lee en segundos enteros).
