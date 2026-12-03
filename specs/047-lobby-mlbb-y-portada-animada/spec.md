# Feature Specification: Lobby y portada animada

**Feature Branch**: `047-lobby-mlbb-y-portada-animada`

**Created**: 2026-12-02

**Status**: Implementada (2026-12-03)

**Input**: «Rediseñar la portada y el lobby siguiendo `docs/design/mlbb-ui-prototype.html`: barra superior con perfil y monedas, accesos rápidos a la izquierda, escenario central animado (Diorama de Sagas o Héroe Destacado), formación y combos plegables a la derecha, dock inferior y botón de batalla dorado, respetando movimiento reducido y sin coste de rendimiento». Plan maestro § 2.2, § 2.5 y § 7.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lobby por zonas (Priority: P1)

Como jugador, al entrar veo mi perfil y monedas arriba, accesos rápidos a la izquierda, mi formación a la derecha, el menú abajo y ¡Batalla! destacado, y llego a todo lo que existía antes.

**Why this priority**: es la estructura del rediseño y la pantalla más visitada.

**Independent Test**: con una partida existente, alcanzar cada panel y la selección de nivel desde el lobby y volver.

**Acceptance Scenarios**:

1. **Given** el lobby, **When** se muestra, **Then** se ven rango y progreso, energía (y su cuenta atrás si no está llena), moneda, NP, Noticias, Ajustes y ¡Batalla!, sin desplazar la pantalla.
2. **Given** cualquier destino del lobby anterior, **When** lo busco, **Then** lo abro en dos toques como máximo, y al cerrarlo vuelvo donde estaba.
3. **Given** Preparación, **When** la abro, **Then** ofrece Equipar, Mejorar y el taller.
4. **Given** noticias sin leer, misiones por reclamar, expedición lista o cápsulas guardadas, **When** veo el lobby, **Then** su acceso lo indica, y la indicación desaparece al resolverse.
5. **Given** un evento o festival activo, **When** veo los accesos rápidos, **Then** aparece con su tiempo restante; sin ninguno activo, el acceso no aparece.
6. **Given** una expedición en curso, **When** veo su acceso, **Then** muestra la cuenta atrás, y al llegar a cero pasa a «lista» sin recargar.
7. **Given** la formación desplegada, **When** la miro, **Then** veo los gatos equipados, los combos activos y el estado del taller, y al tocarla llego a Equipar.

### User Story 2 - En cualquier teléfono (Priority: P1)

Como jugador, uso portada y lobby en vertical u horizontal sin que nada se corte ni se solape.

**Why this priority**: requisito expreso del responsable; hoy el juego se oculta en vertical.

**Independent Test**: abrir portada, lobby y sus paneles en los tamaños de SC-002, en los 3 temas.

**Acceptance Scenarios**:

1. **Given** un teléfono en vertical, **When** abro portada, lobby, sus paneles, la selección de nivel o el resultado, **Then** se pueden usar y no aparece el aviso de girar.
2. **Given** un teléfono en vertical, **When** entro en batalla, **Then** aparece el aviso de girar, con el nombre de la marca y en el idioma activo.
3. **Given** una pantalla baja o estrecha, **When** abro el lobby, **Then** la formación empieza plegada, el dock puede deslizarse y ¡Batalla! sigue visible.
4. **Given** un teléfono con muesca, **When** se muestra el lobby, **Then** ningún control queda bajo ella.

### User Story 3 - Escenario vivo (Priority: P2)

Como jugador, veo en el centro a mi héroe destacado animado o un diorama de las sagas, y elijo cuál.

**Why this priority**: da la personalidad al lobby, que ya funciona sin ello.

**Independent Test**: cambiar modo, héroe y fondo; recargar; comprobar que se conservan.

**Acceptance Scenarios**:

1. **Given** una partida sin elección, **When** entro al lobby, **Then** veo como héroe al primer gato del equipo activo o, si no hay, al primero obtenido.
2. **Given** el modo Héroe, **When** lo toco, **Then** reacciona con una animación breve; puedo elegir otro gato obtenido y otro fondo.
3. **Given** el modo Diorama, **When** uso las flechas o deslizo, **Then** cambia la saga con sus personajes y nombre.
4. **Given** mis elecciones, **When** recargo, **Then** se conservan.
5. **Given** movimiento reducido, **When** veo portada o lobby, **Then** la escena está quieta y completa, incluso si cambio la preferencia con el juego abierto.
6. **Given** un dispositivo que no puede mostrar la escena, **When** abro portada o lobby, **Then** veo un fondo fijo del tema y todo lo demás funciona.

### User Story 4 - Saga de destino (Priority: P2)

Como jugador, elijo la saga con `<` y `>` junto a ¡Batalla! y entro directamente a su mapa.

**Why this priority**: ahorra pasos, pero el mapa ya permite cambiar de saga.

**Independent Test**: elegir otra saga, pulsar ¡Batalla! y ver su mapa.

**Acceptance Scenarios**:

1. **Given** el lobby, **When** cambio la saga, **Then** ¡Batalla! muestra su nombre y, en Diorama, la escena coincide.
2. **Given** una saga elegida, **When** pulso ¡Batalla!, **Then** la selección de nivel abre en ella.
3. **Given** una saga elegida, **When** recargo, **Then** se conserva.

### User Story 5 - Portada animada (Priority: P2)

Como jugador, al abrir el juego veo su emblema sobre una escena con profundidad que responde al puntero, y entro con un toque.

**Why this priority**: primera impresión, sin bloquear el uso.

**Independent Test**: abrir el juego, mover el puntero, abrir Noticias y Ajustes, y entrar.

**Acceptance Scenarios**:

1. **Given** la portada, **When** se muestra, **Then** se ven nombre, subtítulo, gatos patrullando, Noticias con su indicación, Ajustes y Jugar/Continuar.
2. **Given** un puntero, **When** se mueve, **Then** las capas se desplazan con distinta profundidad; en pantallas táctiles derivan solas.
3. **Given** Noticias o Ajustes abiertos desde la portada, **When** los cierro, **Then** sigo en la portada.
4. **Given** teclado, **When** pulso Enter sobre el botón, **Then** entro al lobby.

### Edge Cases

- Héroe, fondo o saga guardados que ya no existen: se usa el valor por defecto.
- Sin equipo o sin gatos obtenidos: el escenario y la formación muestran un estado vacío utilizable.
- Solo una saga: las flechas no se muestran.
- Evento que termina con el lobby abierto: su acceso desaparece.
- Tiempos largos: se muestran en días y horas, no en miles de minutos.
- Pestaña oculta, panel abierto o entrada en batalla: la escena no consume recursos.
- Entrar y salir del lobby y de batalla muchas veces: las unidades siguen viéndose.
- Cambio de tema desde Ajustes: la escena adopta la paleta nueva.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El lobby DEBE organizarse en las zonas del prototipo: perfil y recursos, accesos rápidos, escenario, formación plegable, dock y ¡Batalla!.
- **FR-002**: Todos los destinos actuales DEBEN seguir accesibles en dos toques como máximo: Equipar, Mejorar, Biblioteca, Expedición, Taller, Cápsula, Almacén, Tienda, Misiones, Tesoros, Perfil, Noticias, Ajustes y selección de nivel.
- **FR-003**: El perfil DEBE mostrar avatar, rango y progreso hasta la siguiente recompensa de rango; al alcanzarlas todas, se muestra completo.
- **FR-004**: Las indicaciones y cuentas atrás DEBEN salir de los mismos datos que los paneles y actualizarse sin recargar.
- **FR-005**: El acceso promocional DEBE rotar entre los banners de cápsula disponibles y abrir la Cápsula; se detiene con movimiento reducido o al tener el foco.
- **FR-006**: El escenario DEBE ofrecer los modos Héroe (por defecto) y Diorama, con selección de héroe entre los obtenidos y de fondo entre al menos 3.
- **FR-007**: Modo, héroe, fondo y saga DEBEN conservarse entre sesiones y escribirse al elegirlos; las partidas anteriores siguen siendo válidas.
- **FR-008**: ¡Batalla! DEBE abrir la selección de nivel en la saga elegida.
- **FR-009**: La portada DEBE mostrar emblema, escena por capas, Noticias, Ajustes y Jugar/Continuar.
- **FR-010**: Portada, lobby, paneles, selección de nivel y resultado DEBEN funcionar en vertical; solo la batalla pide girar.
- **FR-011**: Con movimiento reducido NO DEBE haber parallax, partículas en movimiento ni animación continua.
- **FR-012**: La escena DEBE detenerse con la pestaña oculta o un panel abierto, y liberarse al salir de la pantalla.
- **FR-013**: Sin capacidad gráfica, la escena DEBE sustituirse por un fondo fijo sin perder funciones.
- **FR-014**: La escena es decorativa: todo control DEBE tener nombre accesible, foco visible, uso por teclado y objetivo ≥ 44 px, y las cuentas atrás no interrumpen al lector de pantalla.
- **FR-015**: Colores y nombres DEBEN salir del tema y la marca activos; los textos nuevos, en los 4 idiomas.
- **FR-016**: NO DEBEN cambiar reglas, costes, recompensas, desbloqueos ni la batalla.
- **FR-017**: El arte DEBE ser original, sin recursos de otros juegos.

### Key Entities

- **Preferencias del lobby**: modo, héroe, fondo y saga; opcionales.
- **Fondo del lobby**: identificador, nombre y composición por capas derivada del tema.
- **Saga del lobby**: región con niveles, nombre y personajes representativos.

## Success Criteria *(mandatory)*

- **SC-001**: 14 de 14 destinos de FR-002 alcanzables en ≤ 2 toques.
- **SC-002**: 0 recortes o solapes en 320×568, 360×640, 390×844, 568×320, 667×375, 844×390, 768×1024, 1280×720 y 1920×1080, en los 3 temas, con portada, lobby y paneles.
- **SC-003**: en un equipo de referencia, la mediana de fotogramas es ≥ 55 por segundo, y ningún fotograma provoca una actualización de la interfaz.
- **SC-004**: tras 20 ciclos lobby → batalla → lobby hay como máximo una escena activa y las unidades se ven.
- **SC-005**: con un panel abierto o la pestaña oculta, la escena dibuja 0 fotogramas.
- **SC-006**: con movimiento reducido, dos capturas separadas 3 s son iguales, salvo cuentas atrás.
- **SC-007**: las pruebas previas siguen pasando; solo cambian las que fijaban la ubicación o el nombre de un acceso.
- **SC-008**: la portada permite entrar aunque la escena no haya terminado de cargar.

## Assumptions

- El héroe usa los sprites o diseños actuales; el arte definitivo llega con las specs 043 y 050. Por eso el resultado no será idéntico al prototipo, cuyos gatos son ilustraciones propias.
- Los dioramas y fondos se componen con formas por código en los colores del tema.
- Las sagas son las regiones existentes (hoy dos). Los personajes del diorama salen de sus niveles.
- La Biblioteca pasa a llamarse «Personajes» en el dock; su rediseño es la 048.
- Tesoros se abre también desde el dock. Eventos y Festival llevan a la selección de nivel.
- La formación recuerda si está plegada solo durante la sesión.

## Out of Scope

- Galería, showcase y mini cómics (048); cápsula, mapa y HUD de batalla (049); batalla en vertical.
- Rediseño interior de Misiones, Tienda, Noticias, Perfil o Expedición, salvo que no quepan en vertical.
- Sonido, esqueletos (043) y sustitución de héroes (050).
