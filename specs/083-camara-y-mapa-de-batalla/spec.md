# Feature Specification: Cámara y mapa de batalla

**Feature Branch**: `083-camara-y-mapa-de-batalla`
**Created**: 2026-12-11
**Status**: Implemented
**Input**: Maqueta aprobada `docs/design/battle-camera-mockup.html` (secciones 1 y 2) e investigación `docs/investigacion-batalla-camara.md` (propuestas A y B). El usuario pidió: mapa a pantalla completa, mando más bajo y dentro del mapa sin tapar la línea de combate, fichas con iconos más pequeños, zoom para acercar o alejar, y gatos a distintas alturas sobre el mismo carril.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - El mapa ocupa toda la pantalla (Priority: P1)

En el teléfono tumbado, el campo de batalla llena toda la pantalla. El marcador flota sobre el cielo y el cañón, las fichas y la energía van sobre la tierra del mapa, por debajo de la línea de combate.

**Why this priority**: hoy el campo ocupa solo la parte de arriba y la batalla se ve pequeña; es la queja principal.

**Independent Test**: a 800×364, el campo empieza en el borde superior y termina en el inferior; ninguna unidad, base ni barra de vida queda tapada por el mando.

**Acceptance Scenarios**:

1. **Given** una batalla en 800×364, **Then** el lienzo del campo ocupa el 100 % del alto y del ancho.
2. **Given** la línea de combate, **Then** queda por encima del mando, y ningún personaje que pise el carril queda debajo de una ficha, del cañón o de la energía.
3. **Given** la pantalla en vertical o en ordenador, **Then** se mantiene la misma idea: el mando sobre la tierra, el campo detrás.

---

### User Story 2 - Fichas con la cara (Priority: P1)

Las fichas de despliegue muestran la cara del personaje, no el cuerpo entero, en dos filas de cinco. El coste va abajo y la recarga es una línea que se llena.

**Independent Test**: cada ficha mide 48 px en el teléfono tumbado (44 px como mínimo en cualquier pantalla), muestra la cara reconocible, el coste y la recarga, y se pone gris sin energía o recargando.

**Acceptance Scenarios**:

1. **Given** el equipo de 10, **Then** se ven en dos filas de cinco centradas entre el cañón y la energía.
2. **Given** una ficha recargando, **Then** su línea inferior avanza hasta llenarse y la cara vuelve a su color.
3. **Given** la pulsación larga sobre una ficha, **Then** se abre la información de la unidad como hasta ahora (spec 076).

---

### User Story 3 - Acercar, alejar y recorrer el campo (Priority: P2)

El jugador acerca o aleja la cámara con dos dedos (o rueda y botones +/– en el ordenador) y arrastra el campo para moverse. Si no toca nada, la cámara sigue a su gato más adelantado.

**Independent Test**: pellizcar acerca hasta ×2 y aleja hasta «todo el campo»; arrastrar mueve la vista; a los 3 s sin tocar, la cámara vuelve sola al frente.

**Acceptance Scenarios**:

1. **Given** el inicio de una batalla en el teléfono, **Then** la cámara empieza en ×1,4 siguiendo el frente propio.
2. **Given** zoom «todo el campo» (×1), **Then** se ve el carril completo de base a base, como hoy.
3. **Given** el jugador arrastra el campo, **Then** la vista se mueve con el dedo, sin salirse del campo, y no se despliega nada.
4. **Given** 3 s sin tocar el campo, **Then** la cámara vuelve al frente con un deslizamiento suave (o salta directa con movimiento reducido, spec 082).
5. **Given** la pausa, **Then** la cámara se queda quieta y no responde a gestos.
6. **Given** el nivel de zoom elegido, **Then** se recuerda para la siguiente batalla del mismo jugador.

---

### User Story 4 - Minimapa (Priority: P2)

Bajo el marcador hay una tira fina con las dos bases, un punto por unidad (azul propio, rojo rival) y el recuadro de lo que se ve. Tocarla lleva la cámara a ese punto.

**Independent Test**: con zoom ×2, tocar el extremo derecho del minimapa muestra la base rival; el recuadro sigue a la cámara.

**Acceptance Scenarios**:

1. **Given** unidades en el campo, **Then** el minimapa muestra un punto por unidad en su posición.
2. **Given** «todo el campo», **Then** el recuadro cubre el minimapa entero.
3. **Given** el lector de pantalla, **Then** el minimapa se anuncia como control con nombre y no repite cada punto.

---

### User Story 5 - Gatos a distintas alturas del carril (Priority: P3)

Cada unidad pisa el suelo un poco más arriba o más abajo dentro de una franja del carril, en lugar de todas en la misma línea. Las de delante (más abajo en pantalla) tapan a las de detrás.

**Independent Test**: desplegar 5 gatos iguales seguidos: no quedan todos superpuestos en la misma línea; el orden de dibujo sigue la profundidad.

**Acceptance Scenarios**:

1. **Given** dos unidades en la misma posición del carril, **Then** pueden verse a distinta altura de la franja.
2. **Given** una unidad más abajo en la franja, **Then** se dibuja delante de una más arriba.
3. **Given** cualquier profundidad, **Then** el combate (alcances, choques, daño) es idéntico: la profundidad es solo dibujo.

### Edge Cases

- Pantallas muy bajas (≤ 320 px de alto): el mando se reduce (fichas a 44 px) antes de tapar la franja de combate.
- Etapas con `laneLength` distinto: «todo el campo» se ajusta a su largo.
- Unidades fuera de la vista con zoom: no se dibujan (o se recortan) para no gastar.
- Efectos del cañón y de muerte: siguen a la cámara (están en el mundo, no en la pantalla).
- Arrastrar empezando sobre una ficha: no mueve la cámara; arrastrar sobre el campo no despliega.
- Cambio de tamaño u orientación en mitad de la batalla: la cámara reencuadra sin saltos raros.
- La batalla se pausa sola al ir a segundo plano: la cámara no cambia.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El campo de batalla MUST ocupar el 100 % del área de la pantalla de batalla.
- **FR-002**: La línea de combate y su franja de profundidad MUST quedar por encima del mando en todos los tamaños soportados.
- **FR-003**: El mando (cañón, fichas, energía) y el marcador MUST superponerse al campo con fondo semitransparente del tema.
- **FR-004**: Las fichas MUST mostrar la cara del personaje, el coste y la recarga como línea; mínimo 44 px de lado.
- **FR-005**: La cámara MUST permitir zoom entre ×1 («todo el campo») y ×2, con pellizco, rueda y botones +/–.
- **FR-006**: La cámara MUST permitir arrastrar el campo dentro de sus límites, sin desplegar.
- **FR-007**: La cámara MUST seguir al frente propio al empezar y tras 3 s sin gestos; con movimiento reducido, sin deslizamiento.
- **FR-008**: El zoom elegido MUST guardarse por jugador (campo opcional, sin migración); por defecto ×1,4 en pantallas bajas y ×1 en las altas.
- **FR-009**: Un minimapa MUST mostrar bases, unidades y vista, y mover la cámara al tocarlo.
- **FR-010**: Cada unidad MUST tener una profundidad de dibujo estable dentro de la franja del carril, y el orden de dibujo MUST seguir esa profundidad.
- **FR-011**: La función MUST NOT cambiar `src/engine/`, los resultados de combate ni romper datos guardados.
- **FR-012**: Los textos nuevos MUST existir en los 4 idiomas y los controles nuevos MUST tener nombre accesible.
- **FR-013**: La cámara y la profundidad MUST NOT provocar renders de React por fotograma.

### Key Entities

- **Cámara**: centro horizontal, zoom, modo (siguiendo / manual), momento del último gesto.
- **Profundidad de unidad**: desplazamiento vertical fijo por unidad dentro de la franja del carril.
- **Preferencia de zoom** (por jugador): último zoom elegido.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En 800×364 y zoom inicial, el Gato Básico se ve al menos 1,4 veces más alto que hoy.
- **SC-002**: El campo visible gana al menos un 40 % de alto respecto a hoy en 800×364.
- **SC-003**: 0 unidades del carril tapadas por el mando en 800×364, 375×812 y 1280×720.
- **SC-004**: Un jugador encuentra la base rival con el minimapa o arrastrando en menos de 3 s.
- **SC-005**: La batalla mantiene el ritmo actual con 30 unidades en pantalla y zoom ×2.
- **SC-006**: Mismos resultados de combate que antes en las pruebas del motor (0 cambios).

## Assumptions

- La cámara es solo de dibujo: la simulación y el carril (`laneLength`) no cambian; los campos más largos son otra spec (propuesta D).
- Los tamaños de gigante (hoja de la sección 3 de la maqueta, propuesta C) van en su propia spec, con su hoja de arte aprobada antes de integrarse.
- La cara de cada personaje ya existe (`UnitPortrait face`, commit 0646a22a).
- El seguimiento usa la unidad propia más adelantada; si no hay ninguna, la base propia.
- La franja de profundidad mide ≈ 26 unidades de mundo (como en la maqueta); los jefes van al fondo.
