# Feature Specification: Torres de batalla cartoon

**Feature Branch**: `master`

**Created**: 2026-12-04

**Status**: Implementada (2026-12-04)

**Input**: auditoría del 2026-12-03, punto «torres»: las bases de la batalla conservan el estilo neón de `specs/021` (degradados cian y rojo, borde brillante, torreta que gira sin parar), que la biblia de arte marca como deuda. «Empieza con la spec de las torres de batalla.»

El motor, las reglas, el tamaño de las bases en el mundo (46×70) y su escala en pantalla (`specs/045`) no cambian. Solo cambia cómo se dibujan.

## Problemas de partida

1. Las dos bases son las únicas piezas del mundo que siguen en neón. Tienen degradado, borde brillante y una baliza amarilla, todo prohibido en objetos del mundo por la biblia de arte (`docs/art/art-bible.md`, «Bases»).
2. La torreta gira sin parar sin significar nada, y no se ve cuándo el cañón está listo salvo en el botón del HUD.
3. Que una base reciba golpes solo se nota en su barra; la base no reacciona.
4. No coinciden con el mockup aprobado (`docs/design/mlbb-ui-prototype.html`, pantalla Batalla). Allí son torres cartoon con tejado, ventana y cañón lateral, y el cañón muestra su carga.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Bases cartoon que se reconocen (Priority: P1)

Al empezar una batalla, el jugador ve su base como una atalaya felina y la del rival como una guarida con púas, dibujadas como el resto del mundo: contorno oscuro grueso y color plano. Distingue cuál es cuál sin leer nada.

**Why this priority**: Es la deuda visual que motivó la spec, y las bases son el objeto más grande de la batalla.

**Independent Test**: Abrir cualquier etapa en los tres temas: ninguna base tiene degradado, brillo ni baliza, y la aliada se distingue de la enemiga por la silueta aunque la captura se pase a gris.

**Acceptance Scenarios**:

1. **Given** una batalla, **When** aparece la base aliada, **Then** es una torre de piedra clara con tejado azul, orejas de gato, ventana iluminada y un cañón que apunta hacia el carril.
2. **Given** una batalla, **When** aparece la base enemiga, **Then** es una guarida de piedra oscura con tejado granate, púas, una ventana amenazante y su propio cañón hacia el carril, como en el mockup.
3. **Given** cualquiera de los tres temas, **When** se ve la batalla, **Then** las dos bases se leen contra el fondo y su contorno coincide con el de las unidades.

---

### User Story 2 - El cañón de la base muestra su carga (Priority: P1)

El cañón de la base aliada indica cuánto le falta para estar listo. Cuando está listo se destaca, y al dispararlo retrocede y suelta un fogonazo.

**Why this priority**: Hoy la torreta se mueve sin decir nada. Unir su aspecto al cañón especial da información donde el jugador ya está mirando.

**Independent Test**: En una batalla, ver cómo se llena el indicador de la boca del cañón, comprobar que se destaca a la vez que el botón «Cañón» se habilita, disparar y ver el retroceso y el fogonazo.

**Acceptance Scenarios**:

1. **Given** el cañón recargando, **When** pasa el tiempo, **Then** el indicador de la boca se llena en proporción a la recarga.
2. **Given** el cañón listo, **When** el jugador lo mira, **Then** el indicador destaca en el color de información del equipo.
3. **Given** el cañón listo, **When** el jugador dispara, **Then** el cañón retrocede, sale un fogonazo y el indicador vuelve a vaciarse.
4. **Given** la base enemiga, **When** pasa el tiempo, **Then** su cañón no muestra carga, porque el rival no tiene cañón especial.

---

### User Story 3 - La base reacciona al daño (Priority: P2)

Cuando una base recibe un golpe, tiembla y destella un instante. A medida que pierde vida aparecen grietas, y por debajo de un tercio sale humo.

**Why this priority**: Comunica la urgencia «se nos viene encima» que pide la biblia de arte, pero la barra de vida ya da la información esencial.

**Independent Test**: Dejar que los enemigos lleguen a la base aliada: tiembla con los golpes, muestra grietas al bajar de dos tercios y de un tercio, y humea por debajo de un tercio.

**Acceptance Scenarios**:

1. **Given** una base, **When** recibe un golpe, **Then** tiembla y destella brevemente.
2. **Given** golpes continuos, **When** caen muchos seguidos, **Then** la base no destella más de 3 veces por segundo.
3. **Given** una base por debajo de 2/3 de vida, **When** se mira, **Then** tiene una grieta; por debajo de 1/3, más grietas y humo.
4. **Given** «reducir movimiento» activado, **When** la base recibe golpes, **Then** no tiembla ni sale humo en movimiento; las grietas siguen visibles.

---

### User Story 4 - Escudo del jefe legible (Priority: P3)

Mientras el jefe vinculado sigue vivo (`specs/020`), la base enemiga está cubierta por una cúpula de escudo claramente distinta del dibujo de la base.

**Why this priority**: Ya existe como dos círculos finos; solo se redibuja para que se entienda como escudo.

**Independent Test**: Jugar una etapa con jefe vinculado: la cúpula se ve mientras el jefe vive y desaparece cuando cae.

**Acceptance Scenarios**:

1. **Given** el jefe vinculado vivo, **When** se mira la base enemiga, **Then** una cúpula translúcida la cubre por completo.
2. **Given** el jefe derrotado, **When** cae su barrera, **Then** la cúpula desaparece.

---

### Edge Cases

- **Pantallas pequeñas o verticales:** la base sigue la escala de `specs/045` (75 % de la de las unidades). Las piezas finas (púas, orejas, grietas) no bajan de 2 px en pantalla.
- **Pausa:** con la batalla pausada, la base no tiembla, no humea y el indicador no avanza.
- **Reiniciar la etapa:** la base vuelve a estar intacta (sin grietas ni humo) y el cañón empieza recargando.
- **Vida que sube:** si una mejora o un efecto devolviera vida, las grietas desaparecen al recuperar el umbral.
- **Base enemiga destruida (victoria):** el juego pasa al resultado como hoy. Una animación de derrumbe queda fuera de alcance porque obligaría a retrasar ese paso.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Las dos bases se dibujan en cartoon: contorno oscuro grueso del mismo grosor visual que las unidades, color plano con a lo sumo una sombra lateral plana, y sin degradados, brillos ni balizas.
- **FR-002**: La base aliada es una atalaya felina, con torre de piedra clara, tejado azul, dos orejas de gato, ventana iluminada y cañón lateral hacia el carril. La base enemiga es una guarida, con piedra oscura, tejado granate, púas, ventana amenazante y cañón lateral hacia el carril. Siguen la torre y el cañón del mockup aprobado, con nombres y arte propios del proyecto.
- **FR-003**: Las bases se distinguen sin color: la silueta de orejas frente a púas y la dirección del cañón bastan en una captura en gris.
- **FR-004**: El cañón aliado ya no gira. Su boca muestra la carga del cañón especial, de vacía a llena, y se destaca cuando está listo. Al disparar retrocede y suelta un fogonazo de menos de 0,4 s.
- **FR-005**: El cañón enemigo es decorativo y no muestra carga.
- **FR-006**: Al recibir daño la base tiembla y destella. Ese destello no se repite más de 3 veces por segundo, igual que el de las unidades (`specs/044`).
- **FR-007**: Por debajo de 2/3 de vida la base muestra una grieta y por debajo de 1/3 dos más. Por debajo de 1/3 sale humo en movimiento.
- **FR-008**: Con «reducir movimiento» no hay temblor ni humo en movimiento. El destello pasa a un cambio de tono fijo y breve, y las grietas se mantienen.
- **FR-009**: La barra de vida sobre cada base sigue siendo información: conserva el color de equipo y se lee en los tres temas, aunque ya sin degradado.
- **FR-010**: El escudo del jefe es una cúpula translúcida de información que cubre la base enemiga mientras `bossBarrierActive` es verdadero.
- **FR-011**: Ningún componente de React se vuelve a renderizar por fotograma (Constitución § VI). El motor, el tamaño en el mundo, la escala, el carril y la colisión no cambian.
- **FR-012**: Antes de integrarlas en la batalla, las nuevas bases se presentan en una hoja de diseño para que el usuario las apruebe.

### Key Entities

- **Base aliada / Base enemiga**: objeto del mundo en cada extremo del carril, con vida actual y máxima ya existentes. Esta spec no añade datos.
- **Indicador de carga**: lectura del estado de recarga del cañón especial que ya existe (`specialCannon`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En las bases no queda ningún degradado ni brillo, salvo la barra de vida y el escudo, que son información.
- **SC-002**: En una captura de batalla pasada a gris y al 50 %, un observador distingue la base aliada de la enemiga.
- **SC-003**: El indicador de carga y el botón «Cañón» del HUD marcan «listo» en el mismo instante, sin desfase visible.
- **SC-004**: En la batalla más cargada del Capítulo 1, la fluidez es la misma que con las bases actuales.
- **SC-005**: 12 tamaños de pantalla × 3 temas sin bases cortadas ni piezas finas por debajo de 2 px.
- **SC-006**: Pruebas, tipos y lint en verde, y `src/engine/` sin cambios.

## Assumptions

- **Estilo**: se toma la torre y el cañón del mockup aprobado (`tower()` y `.gun` en `mlbb-ui-prototype.html`) y se suman las orejas y las púas de la biblia de arte. Los colores del mundo son fijos y no dependen del tema; el contorno usa el mismo color de línea que las unidades.
- **Carga del cañón**: se lee del estado de batalla que ya existe; el cañón enemigo no tiene mecánica.
- **Variantes por región o capítulo**: quedan fuera. Una sola atalaya y una sola guarida para todas las etapas.
- **Sonido**: los golpes a la base y el disparo ya suenan desde `specs/055`; esta spec no añade sonidos.
- **Aprobación**: se sigue la costumbre del proyecto de enseñar una hoja con las bases (intactas, dañadas, cañón cargando y listo, escudo) antes de integrarlas.

## Fuera de alcance

- Derrumbe animado de la base al ganar o perder.
- Bases distintas por región, capítulo o mejora de base.
- Mover la vida de la base del dibujo al HUD (ya está en ambos).
- Instalación en el celular, copia de seguridad y nombres de marca (otros puntos de la auditoría).

## Verificación

- Hoja de diseño aprobada por el usuario el 2026-12-04 («Apruebo, intégralas»).
- 80 archivos y 1595 pruebas en verde (11 nuevas); tipos y lint sin errores; `src/engine` sin cambios.
- Navegador a 1280×720, 375×812 y 844×390, con los temas Citadel Gold y Comic Battle: bases completas y sin cortar; grietas bajo 2/3, humo bajo 1/3, anillo de carga lleno con el cañón listo, retroceso y fogonazo al disparar, y cúpula del escudo con el jefe vivo (forzado). Sin errores de consola.
- Sin probar en el navegador: los 12 tamaños × 3 temas completos, el tema Sky Anime, «reducir movimiento» (cubierto por pruebas) y un celular real.
