# Feature Specification: Reemplazo de los héroes por gatos

**Feature Branch**: `050-reemplazo-de-heroes`

**Created**: 2026-12-03

**Status**: Implementada (2026-12-03)

**Input**: «Sustituir `hero_1`…`hero_12` por gatos» (plan maestro § 050, art bible, prototipo `docs/design/mlbb-ui-prototype.html`). Doce unidades que se llaman «Gato…» se ven como guerreros humanos de un paquete externo.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver gatos en la batalla (Priority: P1)

El jugador despliega cualquiera de las doce unidades y ve un gato cabezón, con sus orejas, su cola y el equipo que cuenta su historia, que camina y ataca.

**Why this priority**: Es el fallo visible: en un juego de gatos, doce aliados son humanos.

**Independent Test**: Desplegar las doce en una batalla y compararlas con la tabla de diseño.

**Acceptance Scenarios**:

1. **Given** una batalla, **When** se despliega una de las doce, **Then** se ve su gato, con orejas, hocico, cola y su objeto propio.
2. **Given** una de las doce en marcha, **When** avanza, **Then** mueve patas, cuerpo y cola; quieta, respira y parpadea.
3. **Given** una de las doce en combate, **When** golpea, **Then** se distinguen preparación, impacto y recuperación, y el impacto coincide con el golpe real.
4. **Given** la unidad en el bando enemigo, **When** aparece, **Then** se ve en espejo, mirando al jugador.
5. **Given** que muere, retrocede o queda congelada, ralentizada o debilitada, **When** ocurre, **Then** conserva las animaciones y avisos actuales.

### User Story 2 - El mismo gato en todas partes (Priority: P2)

El gato de la batalla es el mismo que aparece en el lobby, los retratos, la ficha, la Cápsula, el mapa y el equipo.

**Why this priority**: Si solo cambiara la batalla, el jugador no reconocería a su unidad.

**Independent Test**: Recorrer las pantallas con las doce unidades y no encontrar ningún guerrero humano.

**Acceptance Scenarios**:

1. **Given** cualquier pantalla con retrato, **When** muestra una de las doce, **Then** aparece el mismo gato, sin recortar orejas, cara ni arma.
2. **Given** el lobby o la ficha, **When** la unidad está en escena o hace una pose, **Then** usa el mismo dibujo animado y el tamaño llena el espacio previsto.
3. **Given** las variantes de color de la ficha, **When** se elige una, **Then** sigue aplicándose y el gato sigue siendo legible.

### User Story 3 - Reconocer a cada uno de un vistazo (Priority: P3)

El jugador distingue las doce por silueta, color y objeto, incluso en el tamaño pequeño de los retratos del mazo.

**Why this priority**: El despliegue se decide en segundos; unidades parecidas provocan errores.

**Independent Test**: Ver las doce juntas a 64 px, en color y en silueta.

**Acceptance Scenarios**:

1. **Given** las doce a 64 px, **When** se comparan, **Then** ninguna pareja comparte color principal y objeto a la vez.
2. **Given** las doce en silueta negra, **When** se comparan, **Then** cada una tiene un contorno distinto y se le ven las orejas.
3. **Given** los tres temas y sus fondos, **When** se mira la batalla, **Then** el contorno separa al gato del fondo.

### Edge Cases

- Si el dibujo no está listo o falla, se ve el diseño por código que ya existe como respaldo; nunca un hueco ni un humano.
- Con movimiento reducido no hay respiración ni parpadeo continuos; el ataque sigue siendo reconocible.
- Con decenas de copias en pantalla se comparte el dibujo: no se genera uno por unidad.
- Un arma larga no cambia el alcance, la posición ni el tamaño real de combate.
- Los textos de las historias y los nombres no cambian.

## Requirements *(mandatory)*

### Functional Requirements

**Dibujo**

- **FR-001**: Las doce unidades DEBEN tener un gato original según la tabla de diseño.
- **FR-002**: Cada gato DEBE cumplir el art bible: bípedo cabezón, orejas siempre visibles, hocico corto, cola, contorno oscuro continuo, colores planos de dos o tres tonos, sin degradados, neón ni brillos, mirando a la derecha.
- **FR-003**: El color principal de cada gato DEBE ser único entre las doce y respetar los límites de saturación y luz del art bible. La rareza no se pinta en el cuerpo.
- **FR-004**: El arte DEBE ser propio y hecho para este juego, sin imágenes de pago, sin personajes ajenos y sin depender del piloto de IA pendiente de aprobación.
- **FR-005**: El dibujo DEBE estar separado en piezas (cola, patas, cuerpo, cabeza, brazos, objeto) con puntos de giro, para que la futura 043 pueda reutilizarlo.

| Unidad | Pelaje y marca | Equipo (de su historia) | Silueta |
|---|---|---|---|
| Básico | Crema, liso | Gorro y pala de panadero | Compacta, pala al hombro |
| Tanque | Gris piedra, manchas | Escudo con forma de muro | Ancha, casi cuadrada |
| Veloz | Naranja, rayas | Bufanda y saca de cartas | Delgada, inclinada hacia delante |
| Pesado | Marrón oscuro | Saco de sal y guantes de lona | Hombros enormes |
| Solar | Dorado apagado | Diadema y báculo con disco solar | Alta, disco sobre la cabeza |
| Blindado | Óxido | Armadura corta que le queda pequeña | Redonda, remaches |
| Escarcha | Azul claro, antifaz blanco | Gorro de lana y pescado helado | Pompón y pescado |
| Debilitador | Lila, calvas grises | Gafas y tomo abierto | Libro grande delante |
| Grillete | Azul grisáceo | Llavero, cadena y bola | Bola arrastrada detrás |
| Guardián Antizombi | Negro violáceo | Capucha y farol | Capa con farol en alto |
| Triple Golpe | Blanco y negro | Fajín y tres estoques | Pose de danza, abanico de hojas |
| Afortunado | Verde trébol | Sombrero y moneda de dos caras | Ala ancha y moneda grande |

**Movimiento**

- **FR-006**: Cada gato DEBE tener al menos reposo, marcha y ataque, movidos por piezas (Constitución § III).
- **FR-007**: El ataque DEBE adaptarse al objeto (golpe, embestida, lanzamiento o conjuro) y mostrar cara de esfuerzo. El impacto visible coincide con el daño.
- **FR-008**: Las animaciones de evento, retroceso, estados y muerte existentes DEBEN seguir funcionando.
- **FR-009**: El movimiento reducido DEBE respetarse como en el resto del juego.

**Presencia**

- **FR-010**: Batalla, lobby, ficha, retratos, Cápsula, mapa, equipo y resultado DEBEN usar el mismo gato.
- **FR-011**: El encuadre DEBE ocupar al menos el 85 % del alto del lienzo; la escala de batalla de la 045 se conserva por unidad.
- **FR-012**: El diseño DEBE verse entero en todos los tamaños de referencia, de 320×568 a escritorio, vertical y horizontal, en los tres temas.
- **FR-013**: Las imágenes `hero_1`…`hero_12`, su lista y el guion que las copia DEBEN retirarse cuando ninguna pantalla las use.

**Límites**

- **FR-014**: NO DEBEN cambiar combate, estadísticas, costes, nombres, historias, partidas guardadas ni las demás unidades.
- **FR-015**: El rendimiento de la batalla con 40 unidades NO DEBE empeorar respecto a la medida tomada antes del cambio.

### Key Entities

- **Diseño de gato**: unidad, colores, marca, equipo, piezas y puntos de giro.
- **Gesto**: reposo, marcha o ataque, expresado como movimiento de piezas.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 12 de 12 unidades muestran un gato en todas las pantallas; 0 apariciones de humanos.
- **SC-002**: Las 12 tienen reposo, marcha y ataque comprobados en capturas de cada momento.
- **SC-003**: A 64 px y en silueta, las 12 son distintas entre sí en la lámina de comparación, que el usuario revisa antes de integrar el arte.
- **SC-004**: Las 12 respetan los límites de color y encuadre del art bible en una prueba automática.
- **SC-005**: La descarga del juego baja al menos 9 MB respecto a la actual (9,8 MB de imágenes de héroes).
- **SC-006**: Con 40 unidades, el tiempo medio por fotograma no sube más de un 5 % y no se crean dibujos nuevos por cada copia.
- **SC-007**: 0 recortes o solapes en los 12 tamaños de referencia y los 3 temas.
- **SC-008**: La lógica de combate queda intacta y todas las pruebas pasan, con cambios solo en las que fijan los héroes antiguos.

## Assumptions

- Los gatos se dibujan en vector con las proporciones del prototipo ya aprobado. Se descartan las imágenes generadas por IA (piloto sin aprobar y con coste) y seguir con fotogramas.
- Estas doce unidades solo tienen Forma Base; no se dibujan formas evolucionadas.
- El art bible pide gatos que miran a la derecha; los del prototipo están de frente y se girarán a tres cuartos.
- La primera entrega de la implementación es la lámina con los doce a tamaño grande, a 64 px y en silueta. Se espera la aprobación del usuario antes de integrar y borrar nada.

## Out of Scope

- El rig general de todas las unidades (043), los demás aliados y los enemigos.
- Formas evolucionadas, trajes nuevos, voces y cambios de historias.
- Las pantallas antiguas «Mejorar» y «Equipo», salvo el retrato que muestran.
