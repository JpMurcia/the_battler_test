# Feature Specification: Galería y ficha de personajes

**Feature Branch**: `048-galeria-personajes-showcase`

**Created**: 2026-12-03

**Status**: Implementada (2026-12-03)

**Input**: «Transformar la navegación de aliados y enemigos en una galería de tarjetas coleccionables con marcos por rareza que abre una ficha a pantalla completa: personaje animado con poses y formas, y pestañas de Estadísticas, Historia, Galería y Extras, con Mejorar siempre a la vista». Plan maestro § 2.3 y § 3.2, prototipo `docs/design/mlbb-ui-prototype.html` y petición del responsable: varias escenas por personaje, ampliables, como foto, animación o mini cómic.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Galería de tarjetas (Priority: P1)

Como jugador, veo a todos los personajes como tarjetas con retrato, rareza y nivel, los filtro con toques y distingo los que aún no tengo.

**Why this priority**: sustituye las listas de texto y es la entrada a todo lo demás.

**Independent Test**: abrir Personajes con una partida existente, filtrar y cambiar entre Aliados y Enemigos.

**Acceptance Scenarios**:

1. **Given** Aliados, **When** se muestra, **Then** cada obtenido enseña retrato, nombre, rareza, nivel con su plus y si está en el equipo; los demás se ven como silueta con candado.
2. **Given** un aliado no obtenido, **When** lo toco, **Then** no se abre su ficha ni se revelan estadísticas o historia.
3. **Given** Enemigos, **When** se muestra, **Then** los encontrados se pueden abrir y los demás son siluetas sin nombre.
4. **Given** filtros de rareza, rasgo, habilidad y estado (todos, obtenidos, en el equipo), **When** los combino, **Then** veo los que cumplen y cuántos son; si no hay ninguno, un aviso permite limpiar.
5. **Given** filtros y desplazamiento, **When** abro una ficha y vuelvo, **Then** se conservan y el foco vuelve a la tarjeta.

### User Story 2 - Ficha con personaje animado (Priority: P1)

Como jugador, abro un personaje a pantalla completa, lo veo moverse, pruebo sus poses y formas y consulto sus datos.

**Why this priority**: es el corazón de la petición.

**Independent Test**: abrir un aliado y un enemigo, usar poses, formas, fondo y pestañas.

**Acceptance Scenarios**:

1. **Given** la ficha, **When** se abre, **Then** el personaje está en reposo animado y puedo reproducir Ataque, Golpeado y Aparición, tras las que vuelve al reposo.
2. **Given** un aliado con formas despiertas, **When** elijo una, **Then** cambian el personaje y sus cifras.
3. **Given** una forma no despierta, **When** la toco, **Then** se ve silueta con candado y lleva a Mejorar.
4. **Given** Estadísticas, **When** la veo, **Then** muestra vida, daño, daño por segundo, alcance y mínimo, velocidad, coste, recarga, tipo de ataque, rasgos, habilidades e inmunidades, con icono y las mismas cifras que se usan en combate.
5. **Given** un enemigo, **When** abro su ficha, **Then** veo sus datos base sin nivel, coste, recarga, formas ni Mejorar.
6. **Given** Equipar o la galería, **When** pido el detalle de un gato, **Then** se abre la misma ficha y al cerrarla vuelvo al origen.
7. **Given** la ficha de un aliado, **When** uso Llevar al lobby o Añadir/Quitar del equipo, **Then** el cambio se guarda; si el equipo está lleno o quedaría vacío, se explica y no cambia.

### User Story 3 - Mejorar desde la ficha (Priority: P1)

Como jugador, siempre tengo a mano Mejorar para subir nivel, despertar formas e invertir talentos sin salir.

**Why this priority**: el responsable pidió que Mejorar sea lo prioritario.

**Independent Test**: con moneda suficiente, subir de nivel y despertar una forma desde la ficha.

**Acceptance Scenarios**:

1. **Given** un aliado, **When** veo cualquier pestaña, **Then** Mejorar está visible, y avisa si puedo subir nivel o despertar.
2. **Given** Mejorar, **When** lo abro, **Then** veo nivel actual y siguiente, coste, saldo y qué se abre al subir (escena o forma).
3. **Given** una forma siguiente, **When** la veo, **Then** muestra requisitos, lo que falta y el cambio de vida y daño; al cumplirlos puedo despertarla y se celebra brevemente.
4. **Given** nivel máximo o saldo insuficiente, **When** miro el botón, **Then** está desactivado con el motivo.
5. **Given** un gato apto para talentos, **When** abro Mejorar, **Then** puedo invertir con las reglas actuales.

### User Story 4 - Historia y galería de escenas (Priority: P2)

Como jugador, leo la historia de cada personaje y desbloqueo escenas suyas que amplío y reproduzco como cómic.

**Why this priority**: petición expresa; aporta coleccionismo sobre una ficha ya útil.

**Independent Test**: abrir escenas de un gato, subirlo hasta abrir otra, verla marcada como nueva y reproducirla.

**Acceptance Scenarios**:

1. **Given** Historia, **When** la abro, **Then** veo cita, procedencia y un relato por cada forma despierta; lo no despierto queda oculto.
2. **Given** Galería, **When** la abro, **Then** las escenas desbloqueadas se ven y las demás aparecen difuminadas con el nivel que exigen.
3. **Given** una subida que abre una escena, **When** ocurre, **Then** se avisa y queda como nueva hasta verla, también tras recargar.
4. **Given** una escena, **When** la toco, **Then** se amplía; si es cómic, avanzo y retrocedo con toque, deslizamiento o teclado, o la reproduzco y pauso.
5. **Given** un enemigo encontrado, **When** abro su Galería, **Then** sus escenas están disponibles.
6. **Given** una escena nueva añadida al catálogo como imagen, animación o cómic, **When** se publica, **Then** aparece sin modificar la pantalla.

### User Story 5 - Extras (Priority: P3)

Como jugador, veo los combos en los que participa el personaje y, cuando existan, sus variantes cosméticas.

**Why this priority**: complementario y preparado para crecer.

**Independent Test**: abrir Extras de un gato con combo y de otro sin él.

**Acceptance Scenarios**:

1. **Given** un gato con combos, **When** abro Extras, **Then** veo miembros, cuáles tengo o equipo y el bono.
2. **Given** un personaje sin combos ni variantes, **When** abro Extras, **Then** hay un estado vacío.
3. **Given** un personaje con variantes definidas, **When** pruebo una, **Then** cambia solo su aspecto en la ficha.

### Edge Cases

- Gato sin formas, sin rareza o sin habilidades: se omiten esos bloques.
- Personaje sin historia o escenas en el catálogo: texto genérico y estado vacío, sin error.
- Escena o animación que no carga: se muestra su título y texto.
- Sin capacidad gráfica: retrato fijo; las poses se ocultan y el resto funciona.
- Gato que aparece también como enemigo: ficha propia en cada pestaña; haberlo encontrado no lo da por obtenido.
- Datos guardados de escenas que ya no existen: se ignoran.
- Cambio de tema con la ficha abierta: adopta la paleta nueva.
- Pulsar varias veces Subir nivel o Despertar: cada pulsación aplica como máximo una mejora válida.
- Nombres largos y números grandes: no se solapan.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Personajes DEBE unificar las dos guías en una galería con Aliados y Enemigos, accesible desde los mismos sitios que hoy.
- **FR-002**: Las tarjetas DEBEN ser verticales 3:4 con marco e icono propios por rareza, reconocibles sin depender solo del color.
- **FR-003**: Aliados DEBE incluir todos los gatos del catálogo; Enemigos, todas las unidades que aparecen en oleadas.
- **FR-004**: Lo no obtenido o no encontrado NO DEBE abrir ficha ni exponer estadísticas, historia o nombre al lector de pantalla.
- **FR-005**: Los filtros DEBEN conservar las reglas actuales, incluidos modo Y/O y orden por nivel, y añadir estado.
- **FR-006**: La ficha DEBE ofrecer reposo, ataque, golpeado y aparición, formas y al menos los fondos del lobby.
- **FR-007**: Las pestañas DEBEN ser Estadísticas, Historia, Galería y Extras, con icono y texto, y manejables con teclado.
- **FR-008**: Mejorar DEBE estar visible en todas las pestañas de un aliado y cubrir nivel, formas y talentos con los costes y requisitos actuales.
- **FR-009**: La mejora NO DEBE anunciar cambios de cifras que el juego no aplica.
- **FR-010**: La ficha DEBE sustituir al panel de detalle en Equipar y en la guía, sin perder información.
- **FR-011**: Cada aliado DEBE tener cita, procedencia, un relato por forma existente y al menos 3 escenas; cada enemigo propio, cita, procedencia, relato y al menos 1 escena. Al menos una escena por aliado DEBE ser cómic de 3 o más viñetas.
- **FR-012**: Las escenas de aliados DEBEN exigir niveles alcanzables con el tope actual, la primera en el nivel 1; las de enemigos, haberlo encontrado.
- **FR-013**: El catálogo de presentación DEBE ser independiente del combate y admitir imagen, animación y cómic, variantes y datos extra opcionales.
- **FR-014**: Las escenas vistas DEBEN conservarse entre sesiones; las partidas anteriores siguen siendo válidas.
- **FR-015**: Con movimiento reducido, reposo y escenas DEBEN quedar quietos; una pose o reproducción pedida muestra su resultado sin movimiento continuo.
- **FR-016**: La ficha NO DEBE coincidir con otra escena animada en marcha, y DEBE detenerse con la pestaña oculta y liberarse al cerrarse.
- **FR-017**: Galería, ficha, Mejorar y visor DEBEN funcionar en vertical y horizontal, con objetivos ≥ 44 px, foco visible, Escape para cerrar y foco devuelto.
- **FR-018**: Colores, marcos y nombres DEBEN salir del tema y la marca; los textos de interfaz nuevos, en los 4 idiomas.
- **FR-019**: NO DEBEN cambiar combate, costes, requisitos, topes ni recompensas.
- **FR-020**: Textos y arte DEBEN ser originales.

### Key Entities

- **Presentación de personaje**: cita, procedencia, relatos por forma, escenas, variantes y datos extra; asociada a una unidad.
- **Escena**: título, tipo (imagen, animación, cómic), viñetas con texto, condición de apertura.
- **Escenas vistas**: identificadores ya abiertos por el jugador; opcional.

## Success Criteria *(mandatory)*

- **SC-001**: los 46 aliados y las 25 unidades de oleada actuales aparecen en su pestaña; el 100 % tiene la presentación exigida en FR-011.
- **SC-002**: desde el lobby, la ficha de un gato visible se abre en 2 toques y Mejorar en 3.
- **SC-003**: 0 recortes o solapes en 320×568, 360×640, 390×844, 568×320, 667×375, 844×390, 768×1024, 1280×720 y 1920×1080, en los 3 temas, en galería, cada pestaña, Mejorar y visor.
- **SC-004**: las cifras de la ficha coinciden con las de combate (sin bonos) en el 100 % de unidades y formas.
- **SC-005**: en un equipo de referencia, la mediana es ≥ 55 fotogramas por segundo en la ficha y ningún fotograma actualiza la interfaz; la galería responde a un filtro en menos de 0,1 s.
- **SC-006**: tras abrir y cerrar 20 fichas hay como máximo una escena activa y las unidades se ven.
- **SC-007**: las pruebas previas siguen pasando; solo cambian las que fijan la presentación de las guías o del panel de detalle.
- **SC-008**: 0 datos de personajes bloqueados accesibles por pantalla, teclado o lector.

## Assumptions

- Son aliados los 46 gatos del catálogo; enemigos propios, los 19 restantes. Seis gatos también aparecen en oleadas, por eso Enemigos suma 25 y esos seis reutilizan la historia y escenas del aliado.
- Las escenas se componen por código con fondos propios y los personajes actuales; el arte ilustrado puede sustituirlas al llegar 043 y 050.
- Los relatos y cómics se escriben en español, como hoy los nombres de unidades; el catálogo deja sitio a traducciones.
- Niveles de apertura: 1, 5 y 10; escenas adicionales, hasta 20. Cuenta el nivel sin el plus.
- Sin ilustración propia por forma, las formas se distinguen con tratamiento visual (marco, tamaño y detalle).
- Mejorar en el menú de Preparación sigue existiendo para mejoras de base y rango.
- No se crean variantes cosméticas en esta spec; solo su soporte.
- Tres hechos actuales del juego que esta spec **no cambia** y muestra con honestidad: el nivel no aumenta vida ni daño; las 12 formas Verdaderas piden nivel 30 y el tope es 20; ninguna unidad cumple hoy los requisitos de talentos (forma Verdadera y rareza Megarraro o Legendario). Corregirlos exige una spec de balance.

## Out of Scope

- Cápsula, mapa y HUD (049); rediseño interior de Equipar y Mejorar base.
- Maestría, voces y sonido; venta u obtención de variantes; uso de variantes en combate.
- Esqueletos (043), arte definitivo y sustitución de héroes (050).
- Cambios de balance, topes, requisitos o talentos.
