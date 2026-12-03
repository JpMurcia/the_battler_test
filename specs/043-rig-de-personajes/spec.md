# Feature Specification: Personajes por piezas para todo el catálogo

**Feature Branch**: `043-rig-de-personajes`

**Created**: 2026-12-03

**Status**: Implementada (2026-12-03)

**Input**: Número reservado para el rig de personajes. La 050 ya dio arte por piezas a 12 unidades; quedan 53 (34 aliados y 19 enemigos) dibujadas como figuras simples que ahora desentonan.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Todos los aliados son gatos (Priority: P1)

El jugador ve los 34 aliados restantes con el mismo estilo que los doce de la 050: cara, orejas, cola y equipo sacado de su historia, con reposo, marcha y ataque.

**Why this priority**: Son los personajes del equipo, la galería y la Cápsula; la mezcla de estilos es lo más visible hoy.

**Independent Test**: Recorrer galería, ficha y batalla con los 46 aliados y no encontrar ninguna figura simple.

**Acceptance Scenarios**:

1. **Given** cualquier aliado, **When** aparece en cualquier pantalla, **Then** se ve su gato y es el mismo dibujo en todas.
2. **Given** un aliado en batalla, **When** camina, espera o golpea, **Then** se distinguen los tres gestos y el impacto coincide con el daño.
3. **Given** dos aliados cualesquiera a 64 px, **When** se comparan, **Then** difieren en color principal y en silueta u objeto.

### User Story 2 - Enemigos con cuerpo propio (Priority: P2)

Los 19 enemigos dejan de ser figuras: perro, serpiente, hipopótamo flotante, foca, unicornio, La Máscara y los demás tienen un cuerpo que se mueve según lo que son.

**Why this priority**: Aparecen en cada batalla y el jugador debe saber a qué se enfrenta.

**Independent Test**: Ver cada enemigo en batalla y en la galería de enemigos.

**Acceptance Scenarios**:

1. **Given** un enemigo, **When** avanza, **Then** se mueve según su cuerpo: pisa, repta, flota o vuela.
2. **Given** un enemigo, **When** ataca, **Then** muestra preparación, impacto y recuperación.
3. **Given** un enemigo y un aliado, **When** coinciden en el carril, **Then** se distinguen por silueta: ningún enemigo lleva orejas de gato, salvo La Máscara si su diseño lo justifica tras la careta.
4. **Given** La Máscara, **When** aparece, **Then** se reconoce como jefe por tamaño y silueta, sin brillo ni rareza pintada.

### User Story 3 - Las formas se notan (Priority: P3)

Las 15 unidades que evolucionan muestran su forma: cada una añade una pieza de equipo sin cambiar masa ni color.

**Why this priority**: Evolucionar es una meta larga y hoy no cambia el dibujo.

**Independent Test**: Alternar las formas en la ficha y desplegar cada una en batalla.

**Acceptance Scenarios**:

1. **Given** una unidad con formas, **When** cambia de forma en la ficha, **Then** el dibujo muestra la pieza de esa forma.
2. **Given** una unidad evolucionada, **When** se despliega, **Then** se ve en la forma que tiene el jugador.
3. **Given** una forma bloqueada, **When** se consulta, **Then** se muestra como la ficha actual muestra lo bloqueado.

### Edge Cases

- Si un dibujo falla o no está listo, se ve el diseño por código actual.
- Los enemigos que usan una unidad aliada salen en espejo, en Forma Base.
- Unidades muy anchas o altas (Coloso, Titán, La Máscara) caben en el carril sin tapar la barra de la base.
- Con movimiento reducido no hay movimiento continuo; el ataque sigue siendo reconocible.
- Las variantes de color y el eco de derrota siguen funcionando.
- Una unidad nueva sin arte no rompe el juego: usa el respaldo y una prueba la señala.

## Requirements *(mandatory)*

### Functional Requirements

**Arte**

- **FR-001**: Las 53 unidades DEBEN tener arte propio por piezas, con motivo tomado de su historia. Ninguna copia personajes ajenos ni usa generación de pago.
- **FR-002**: DEBEN cumplirse las reglas del art bible y los límites de color ya probados en la 050; el color principal es único en todo el catálogo. Los colores que hoy superan el límite se ajustan conservando su tono.
- **FR-003**: Los aliados DEBEN compartir proporciones y rasgos con los doce de la 050, y variar en anchura, altura, cara, marca y equipo.
- **FR-004**: Los enemigos DEBEN usar al menos cinco tipos de cuerpo: cuadrúpedo, erguido, reptante, flotante y alado.
- **FR-005**: La rareza y el bando NO se pintan en el cuerpo.

**Movimiento**

- **FR-006**: Cada tipo de cuerpo DEBE tener reposo, marcha y ataque.
- **FR-007**: El ataque DEBE distinguir por tipo: único, en área, a distancia, múltiple (tantos golpes visibles como da la unidad) y crítico (preparación más larga).
- **FR-008**: El impacto visible DEBE coincidir con el daño; congelada, la unidad queda quieta.
- **FR-009**: Retroceso, aparición, golpe, derrota y movimiento reducido DEBEN seguir funcionando.

**Formas**

- **FR-010**: Las 15 unidades con formas DEBEN mostrar una pieza añadida en la segunda y otra en la verdadera, en ficha, lobby, retratos del equipo y batalla.
- **FR-011**: La forma mostrada DEBE ser la que tiene el jugador; en la ficha, la seleccionada.

**Presencia y límites**

- **FR-012**: Todas las pantallas que muestran unidades DEBEN usar el mismo dibujo, en los 12 tamaños y los 3 temas.
- **FR-013**: NO cambian combate, estadísticas, nombres, historias, partidas guardadas ni la escala de batalla.
- **FR-014**: El rendimiento con 40 unidades y 10 tipos distintos en pantalla NO DEBE empeorar más de un 5 % respecto a la medida previa, y la descarga no crece más de 300 KB. Excepción aceptada (2026-12-03): con tarjeta gráfica sube 0,02–0,04 ms por fotograma, más del 5 % (ver `plan.md`).
- **FR-015**: Una prueba DEBE fallar si una unidad del catálogo no tiene arte por piezas.

### Entregas con revisión

Cada tanda presenta una lámina (grande, 64 px, silueta y gestos) y espera aprobación antes de integrarse.

| Tanda | Contenido | Unidades |
|---|---|---|
| 1 | Aliados del Capítulo 1 | 15 |
| 2 | Aliados restantes: habilidades, semilla, legendarios y colaboración | 19 |
| 3 | Enemigos | 19 |
| 4 | Piezas de formas | 15 unidades, 30 piezas |

### Key Entities

- **Arte de unidad**: piezas, puntos de giro, color principal y encuadre.
- **Tipo de cuerpo**: qué piezas tiene y cómo se mueve.
- **Pieza de forma**: equipo añadido por la segunda forma o la verdadera.

## Success Criteria *(mandatory)*

- **SC-001**: 65 de 65 unidades del catálogo con arte por piezas; 0 figuras simples en uso normal.
- **SC-002**: Reposo, marcha y ataque comprobados en lámina para las 53.
- **SC-003**: 65 colores principales distintos y dentro de los límites, por prueba automática.
- **SC-004**: El usuario aprueba las cuatro láminas.
- **SC-005**: Las 15 unidades con formas enseñan tres dibujos distintos.
- **SC-006**: Se cumple FR-014 con medida antes y después, con la excepción anotada allí.
- **SC-007**: 0 recortes o solapes nuevos en los 12 tamaños y los 3 temas.
- **SC-008**: La lógica de combate no cambia y todas las pruebas pasan.

## Assumptions

- Se amplía el montaje de la 050 en lugar del camino con ilustraciones de IA recortadas que planteaba la investigación: ya está aprobado, probado y sin coste.
- «Gato» incluye a Cavernícola Garrochista, que se dibuja como gato cavernícola.
- Las formas no cambian el tamaño en batalla más allá de lo que ya hace la vida de la unidad.

## Out of Scope

- Torres de base, fondos, efectos de habilidad e iconos de estado.
- Voces, celebraciones de victoria y trajes nuevos.
- Cambios de balance o unidades nuevas.
- Pantallas antiguas «Mejorar» y «Equipo», salvo el retrato.
