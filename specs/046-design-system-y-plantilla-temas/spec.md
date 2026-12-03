# Feature Specification: Sistema de diseño y plantilla de temas

**Feature Branch**: `046-design-system-y-plantilla-temas`

**Created**: 2026-12-02

**Status**: Implementada (2026-12-03)

**Input**: «Reestructurar el sistema visual global para eliminar el reskin cyber-neón (`021`) e introducir una capa parametrizable de temas y marca basada en `docs/design/mlbb-ui-prototype.html`, con 3 temas intercambiables en vivo desde Ajustes, sin alterar reglas de juego ni progreso guardado». Plan maestro § 3 y § 7.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Todo el juego deja de ser neón (Priority: P1)

Como jugador, al abrir el juego veo el tema Citadel Gold (azul noche, vidrio oscuro y oro) en todas las pantallas, en lugar de negro con resplandores cian.

**Why this priority**: es el motivo del rediseño y la base sobre la que se construyen las specs 047 a 049.

**Independent Test**: recorrer todas las pantallas y paneles con una partida nueva y comprobar que ninguno muestra resplandor neón, negro puro ni la tipografía anterior.

**Acceptance Scenarios**:

1. **Given** una partida nueva, **When** se abre el juego, **Then** se aplica Citadel Gold desde la primera imagen visible, sin destello de otro aspecto.
2. **Given** cualquier pantalla o panel, **When** se muestra, **Then** fondos, superficies, bordes, botones, textos y rarezas usan la paleta del tema activo.
3. **Given** un nodo de etapa, una pestaña activa o una cápsula, **When** se muestra, **Then** su estado se distingue por color y borde, sin resplandor.

### User Story 2 - Elegir tema en vivo (Priority: P1)

Como jugador, en Ajustes elijo entre Citadel Gold, Sky Anime y Comic Battle, veo el resultado al instante y mi elección se conserva.

**Why this priority**: sin el selector no existe plantilla intercambiable.

**Independent Test**: elegir cada tema, aplicar, recargar y comprobar que sigue activo.

**Acceptance Scenarios**:

1. **Given** Ajustes abierto, **When** elijo otro tema, **Then** la interfaz cambia al instante sin recargar ni perder los demás ajustes sin guardar.
2. **Given** un tema en previsualización, **When** pulso Aplicar/Guardar, **Then** queda guardado y sigue activo al volver a abrir el juego.
3. **Given** un tema en previsualización, **When** salgo sin aplicar (Volver, cerrar o Escape), **Then** vuelve el tema guardado.
4. **Given** un lector de pantalla o teclado, **When** recorro el selector, **Then** cada tema se anuncia con su nombre y estado, y se elige solo con teclado.

### User Story 3 - Cambiar la marca desde un único sitio (Priority: P2)

Como responsable del proyecto, cambio nombre del juego, subtítulo, monedas, secciones y etiquetas de rareza en un único lugar para reutilizar el juego con otra temática.

**Why this priority**: convierte el proyecto en plantilla, pero el rediseño tiene valor sin ello.

**Independent Test**: activar la marca alternativa «Zarpa Real» y comprobar que los nombres cambian en todas las pantallas sin editar ninguna otra cosa.

**Acceptance Scenarios**:

1. **Given** la marca por defecto, **When** se recorre el juego, **Then** los nombres visibles son los actuales.
2. **Given** la marca Zarpa Real, **When** se recorre el juego, **Then** título, monedas, expedición, taller y rarezas usan sus nombres y no queda ninguno de la marca anterior.
3. **Given** un nombre de moneda o sección sin traducción en el idioma activo, **When** se muestra, **Then** se usa el español.

### Edge Cases

- Tema guardado que ya no existe o está dañado: se usa Citadel Gold y el juego arranca.
- Partida guardada antes de esta spec: se conserva todo y se aplica Citadel Gold.
- Las fuentes no cargan o no hay conexión: se usan fuentes del sistema, sin textos invisibles.
- Desenfoque no soportado: los paneles siguen siendo legibles.
- Cambio de tema con una batalla en curso: no es posible desde la batalla; al entrar se usa el tema activo.
- Movimiento reducido: el cambio de tema es inmediato, sin transición.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El juego DEBE ofrecer tres temas: Citadel Gold (por defecto), Sky Anime y Comic Battle, con la paleta, bordes, radios, sombras y tipografías del prototipo aprobado.
- **FR-002**: Todo valor visual de las pantallas DEBE salir del tema activo; ninguna pantalla fija colores o tipografías propios.
- **FR-003**: Las pantallas y paneles existentes DEBEN adoptar el tema sin cambiar su disposición ni su comportamiento.
- **FR-004**: No DEBE quedar resplandor neón, fondo negro puro ni la tipografía Orbitron en la interfaz.
- **FR-005**: Ajustes DEBE incluir un selector de tema con previsualización inmediata, guardado al aplicar y reversión al salir sin aplicar.
- **FR-006**: El tema elegido DEBE conservarse entre sesiones; las partidas existentes siguen válidas sin pérdida de datos.
- **FR-007**: Un identificador de tema desconocido o ausente DEBE resolverse a Citadel Gold.
- **FR-008**: Texto normal y etiquetas (incluidas rarezas) DEBEN cumplir contraste de 4,5:1 sobre su superficie en los tres temas; bordes de control y foco, 3:1.
- **FR-009**: El color no DEBE ser la única señal de estado: los temas conservan los textos, iconos y bordes actuales.
- **FR-010**: Nombre del juego, subtítulo, monedas, expedición, taller y rarezas visibles DEBEN resolverse desde una única configuración de marca, con los nombres actuales por defecto y «Zarpa Real» como segunda marca incluida.
- **FR-011**: Los identificadores internos, datos de balance y valores guardados NO DEBEN cambiar al cambiar tema o marca.
- **FR-012**: Las reglas de combate, economía y progreso NO DEBEN cambiar.
- **FR-013**: El cambio de tema DEBE respetar la preferencia de movimiento reducido.
- **FR-014**: La guía de arte DEBE dejar de exigir interfaz neón; las reglas del mundo (contorno grueso y color plano) se mantienen.

### Key Entities

- **Tema**: identificador, nombre, carácter (oscuro, claro o cartoon), conjunto completo de valores visuales y colores de rareza.
- **Marca**: identificador, nombre y subtítulo del juego, nombres de monedas, secciones y rarezas, con traducciones opcionales.
- **Ajustes del jugador**: suman un tema elegido, opcional.

## Success Criteria *(mandatory)*

- **SC-001**: El 100 % de las pantallas y paneles cambia de aspecto al elegir cada tema, en menos de 0,2 segundos y sin recargar.
- **SC-002**: El tema elegido sigue activo en 10 de 10 reaperturas.
- **SC-003**: Todas las combinaciones de texto y superficie definidas cumplen FR-008 en los tres temas.
- **SC-004**: La batería de pruebas existente (893) sigue en verde sin debilitar ninguna comprobación.
- **SC-005**: Cambiar de marca requiere editar un único valor y no deja nombres de la marca anterior en pantalla.
- **SC-006**: Ningún archivo de reglas de combate cambia.
- **SC-007**: Sin desplazamiento lateral ni controles fuera de pantalla en 568×320, 667×375, 740×360, 844×390, 932×430, 1024×768 y 1280×720, en los tres temas.

## Assumptions

- La marca por defecto conserva los nombres actuales para no alterar las pruebas; activar Zarpa Real es decisión del responsable.
- El fondo de lobby configurable (diorama o héroe favorito) pasa a la 047, que es donde existen ambos modos; un ajuste sin efecto visible no aporta valor.
- El juego sigue siendo solo horizontal en móvil; el soporte vertical del prototipo se decide en la 047.
- Los colores de equipo y de efectos dentro del lienzo de batalla no cambian; el HUD completo corresponde a la 049.

## Out of Scope

Nueva disposición del lobby y portada (047), galería, formas y cómics (048), gacha, mapa y HUD (049), barra de 10 gatos en batalla (spec propia), y los poderes nuevos de torreta.
