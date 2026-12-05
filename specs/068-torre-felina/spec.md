# Spec 068 — Torre Felina

Origen: `docs/ideas/opciones-de-contenido.md`, opción 2.

## Historias

- **US1 — Subir la torre.** En Retos → «Torre Felina» se juega el piso siguiente. Hay 30 pisos y ninguno gasta energía. Cada piso usa una etapa del Capítulo 1, cada vez más avanzada. Los enemigos ganan un 1 % de fuerza por piso. Cada 3 pisos se añade una regla fija para ese piso.
- **US2 — Premios.** La primera victoria de cada piso da 200 + 30 × piso Monedas. Cada 5 pisos hay además 3 NP y 100 créditos de Cápsula. En el piso 30 son 10 NP y 300 créditos. Una barra muestra el progreso y la lista de premios grandes.

## Requisitos

- **FR-001**: Las etapas son `modo:torre:<piso>`. Se abre con los Retos (3 victorias de campaña). Cada piso pide el anterior. El piso más alto se guarda en `modes.towerFloor`.
