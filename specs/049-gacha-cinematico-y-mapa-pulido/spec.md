# Feature Specification: Cápsula cinemática, mapa, batalla y resultado

**Feature Branch**: `049-gacha-cinematico-y-mapa-pulido`

**Created**: 2026-12-03

**Status**: Implementada (2026-12-03)

**Input**: «Rediseñar la Cápsula con banners heroicos, apertura cinemática y revelado de cartas con gestión rápida, salto y movimiento reducido; y llevar el mapa de etapas, el HUD de batalla y el resultado al sistema de temas». Plan maestro § 2.4 y § 049, prototipo `docs/design/mlbb-ui-prototype.html`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Invocar con una Cápsula cinemática (Priority: P1)

El jugador ve un banner grande con sus personajes destacados, consulta las tasas si quiere, tira ×1 o ×11 y presencia una apertura animada que acaba en cartas con retrato, rareza y nombre.

**Why this priority**: Es la pantalla menos acabada del juego (inicial de un nombre dentro de un círculo) y el núcleo del pedido.

**Independent Test**: Con créditos suficientes, tirar ×1 y ×11 en cada banner, saltar la animación y comprobar que el almacén contiene lo mismo que se mostró.

**Acceptance Scenarios**:

1. **Given** la Cápsula, **When** cambia de banner, **Then** cambian arte, nombre, lema y personajes destacados, que pertenecen de verdad a ese banner.
2. **Given** créditos suficientes, **When** tira, **Then** se descuenta el coste una sola vez, ve la apertura y después las cartas obtenidas.
3. **Given** la apertura o el volteo de cartas en curso, **When** pulsa «Saltar», **Then** ve de inmediato todos los resultados.
4. **Given** créditos insuficientes, **When** mira los botones, **Then** están deshabilitados y la pantalla dice cuántos créditos faltan.
5. **Given** «Ver tasas», **When** se abre, **Then** muestra por rareza el porcentaje real y los iconos de los gatos que pueden salir, sin abrir fichas.
6. **Given** movimiento reducido, **When** tira, **Then** pasa a los resultados sin partículas, destellos ni giros.

---

### User Story 2 - Decidir qué hacer con cada cápsula (Priority: P1)

Al revelarse, cada carta dice si es nueva o duplicada, y el jugador la activa o canjea allí mismo o más tarde en el Almacén.

**Why this priority**: Hoy hay que salir, cambiar de pestaña y buscar cada cápsula en una lista de texto.

**Independent Test**: Obtener una unidad nueva y un duplicado, activar una, canjear otra y dejar el resto para el Almacén.

**Acceptance Scenarios**:

1. **Given** una unidad que no posee ni tiene pendiente, **When** se revela, **Then** lleva «¡NUEVO!»; si la posee, o ya había aparecido en el almacén o antes en la misma tirada, lleva «+1».
2. **Given** las cartas reveladas, **When** activa, **Then** la unidad se suma o sube su nivel «+» y la carta queda marcada como resuelta.
3. **Given** una cápsula, **When** la canjea, **Then** ve antes cuánto recibe; canjear una «¡NUEVO!» exige confirmar que la pierde.
4. **Given** varias cápsulas pendientes, **When** pulsa «Activar todas», **Then** se activan solo las de esa vista y se informa de cuántas.
5. **Given** el Almacén, **When** lo abre, **Then** ve tarjetas con retrato, marco de rareza y estado, o un estado vacío con acceso a invocar.

---

### User Story 3 - Elegir etapa en un mapa con ambiente (Priority: P2)

El mapa presenta cada saga con fondo por capas, camino y nodos ilustrados, y el panel de la etapa explica qué cuesta, qué da y por qué no se puede entrar.

**Why this priority**: Es el paso obligado antes de cada partida.

**Independent Test**: Abrir cada saga y un evento, seleccionar etapas superadas, actual y bloqueadas, con y sin energía.

**Acceptance Scenarios**:

1. **Given** una saga, **When** se abre, **Then** el mapa queda situado en su etapa actual y esta se distingue de superadas, bloqueadas, jefe y eventos también sin color.
2. **Given** una etapa disponible, **When** la toca, **Then** ve nombre, dificultad, energía, monedas base, tesoro u objetos y enemigos ya encontrados; los demás salen en silueta.
3. **Given** una etapa bloqueada, **When** la toca, **Then** el panel dice qué etapa falta superar y no permite atacar.
4. **Given** energía insuficiente, **When** mira el panel, **Then** ve cuánta falta y el tiempo estimado.
5. **Given** un nodo enfocado con teclado, **When** pulsa Intro, **Then** abre el panel; Escape lo cierra y devuelve el foco.

---

### User Story 4 - Pelear con un HUD claro en cualquier orientación (Priority: P1)

Durante la batalla el jugador ve ambas bases, energía, cañón y sus gatos con retrato y coste real, puede pausar, consultar una unidad y jugar también en vertical.

**Why this priority**: Es donde más tiempo se pasa. El coste mostrado hoy ignora el descuento del arco y bloquea despliegues que sí se pueden pagar.

**Independent Test**: Jugar una etapa con descuento de arco en vertical y horizontal, desplegar con la energía justa, pausar, reanudar, reiniciar y abandonar.

**Acceptance Scenarios**:

1. **Given** una etapa con descuento de arco, **When** mira un gato, **Then** el coste mostrado y el que habilita el botón son los que se cobran.
2. **Given** un gato en recarga o sin energía, **When** lo mira, **Then** distingue la recarga de la falta de energía y ve cuánto falta.
3. **Given** un gato, **When** mantiene pulsado o usa el control de información, **Then** ve rol, habilidades y rasgos con icono y sin cifras, y no se despliega.
4. **Given** la batalla, **When** pulsa pausa, **Then** todo se detiene y un panel ofrece Reanudar, Reiniciar, Ajustes de sonido y Abandonar.
5. **Given** Reiniciar o Abandonar, **When** los elige, **Then** se avisa de lo que se pierde (energía de misión y objetos usados) y se pide confirmación.
6. **Given** un teléfono en vertical, **When** entra en batalla, **Then** puede jugarla entera sin girarlo.
7. **Given** la pestaña del navegador oculta, **When** vuelve, **Then** la batalla está en pausa con su panel.

---

### User Story 5 - Saber qué gané y seguir jugando (Priority: P2)

Al acabar, el jugador ve lo que recibió de verdad y continúa sin dar rodeos.

**Why this priority**: Hoy se muestra la recompensa base en lugar de la otorgada, y nada en los eventos.

**Independent Test**: Ganar una etapa con bonificación, con tesoro, con unidad y de evento, y perder otra, comparando el panel con los saldos.

**Acceptance Scenarios**:

1. **Given** una victoria, **When** aparece el resultado, **Then** las monedas coinciden con el aumento del saldo y se listan tesoros, unidades, objetos y premios de arco nuevos.
2. **Given** una victoria de evento, **When** aparece el resultado, **Then** muestra también su recompensa.
3. **Given** una victoria con siguiente etapa abierta, **When** pulsa «Siguiente», **Then** ve su coste de energía y entra si le alcanza; si no, se explica.
4. **Given** una derrota, **When** aparece el resultado, **Then** ofrece Reintentar con su coste, Mejorar equipo y Volver al mapa.
5. **Given** una acción del resultado, **When** la pulsa dos veces seguidas, **Then** solo se cobra y ejecuta una vez.

### Edge Cases

- Cerrar o recargar durante la apertura: lo tirado ya está en el almacén y no se pierde ni duplica.
- Fallo al guardar una tirada: se informa y la pantalla vuelve a quedar utilizable.
- Dos copias de una unidad nueva en la misma tirada: la primera «¡NUEVO!», las demás «+1».
- Canjear la primera copia de una unidad con otra pendiente: los distintivos del Almacén se recalculan.
- Unidad sin imagen: usa el retrato dibujado existente. Dispositivo sin gráficos acelerados: se revela sin animación.
- Evento o festival que termina con el mapa, el resultado o la Cápsula abiertos: sus accesos desaparecen o explican el motivo.
- Última etapa de la campaña: sin «Siguiente». Reintentar un evento caducado: no disponible.
- Victoria estando en pausa o con el panel de información abierto: el resultado sustituye a ambos.
- Girar el teléfono, cambiar de tema o de idioma a mitad de batalla: no reinicia ni altera la partida.
- Equipo de menos de 6 gatos, nombres largos, letra del sistema ampliada, números de seis cifras.

## Requirements *(mandatory)*

### Functional Requirements

**Cápsula**

- **FR-001**: La Cápsula MUST ofrecer los banners existentes con arte a sangre, selector y de 1 a 3 personajes destacados tomados de su propio conjunto de premios.
- **FR-002**: Probabilidades, costes, conjuntos, cantidad de premios y valores de canje MUST permanecer idénticos.
- **FR-003**: Las tasas MUST mostrarse en un panel informativo con porcentajes e iconos por rareza derivados de los datos reales; una rareza ausente o sin premios no se anuncia.
- **FR-004**: La apertura MUST durar como máximo 4 s en ×1 y 8 s en ×11, graduar su efecto por la rareza más alta y poder saltarse en todo momento.
- **FR-005**: Los destellos MUST NOT superar 3 por segundo, y con movimiento reducido no habrá apertura animada.
- **FR-006**: El resultado MUST quedar guardado antes de mostrarse; una tirada en curso MUST bloquear otra.
- **FR-007**: Cada carta MUST mostrar retrato, marco e icono de rareza, nombre y «¡NUEVO!» o «+1», con anuncio para lector de pantalla.
- **FR-008**: El revelado y el Almacén MUST permitir activar y canjear con las reglas actuales, mostrando antes lo que se recibe y confirmando los canjes que pierden una unidad nueva.
- **FR-009**: «Activar todas» MUST limitarse a las cápsulas pendientes de la vista y no canjear ninguna.
- **FR-010**: El acceso «Almacén» del lobby MUST seguir abriendo el Almacén directamente.

**Mapa**

- **FR-011**: Cada saga MUST tener fondo por capas con profundidad, camino y nodos ilustrados; el movimiento de capas cesa con movimiento reducido.
- **FR-012**: Los estados superada, actual, bloqueada, jefe y evento MUST distinguirse por forma o icono además de color.
- **FR-013**: El panel de etapa MUST mostrar dificultad, energía, recompensas base y enemigos, ocultando los no encontrados.
- **FR-014**: Toda acción no disponible MUST explicar el motivo: etapa previa, energía que falta o evento terminado.
- **FR-015**: Desbloqueo, posiciones, energía y objetos de batalla MUST conservar sus reglas; festival y tesoros siguen accesibles desde el mapa.

**Batalla**

- **FR-016**: El HUD MUST mostrar vida de ambas bases, barrera del jefe, energía, cañón y su cabeza, velocidad y pausa, con icono y etiqueta accesible.
- **FR-017**: El despliegue MUST mostrar hasta 6 gatos con retrato, coste efectivo y estado; coste mostrado, habilitación y cobro MUST usar la misma regla.
- **FR-018**: La información por pulsación larga MUST tener equivalente por teclado y toque normal, y no desplegar la unidad.
- **FR-019**: La pausa MUST detener la simulación, cerrarse con Escape y activarse sola al ocultarse la página.
- **FR-020**: Abandonar y reiniciar MUST pedir confirmación; reiniciar cobra la energía como una entrada nueva y no devuelve objetos.
- **FR-021**: La batalla MUST ser jugable en vertical y horizontal, y el aviso de girar desaparece.
- **FR-022**: La alternancia de filas MUST dejar de ser necesaria: la barra se adapta al espacio.
- **FR-023**: Las animaciones del campo y del HUD MUST respetar movimiento reducido y no provocar trabajo de interfaz por fotograma (constitución § VI).

**Resultado**

- **FR-024**: El resultado MUST mostrar exactamente lo otorgado en esa partida, incluidos eventos y premios de arco, y otorgarlo una sola vez.
- **FR-025**: Tras ganar MUST ofrecer Siguiente (si existe), Repetir y Mapa; tras perder, Reintentar, Mejorar equipo y Mapa, con sus costes.
- **FR-026**: Reintentar, repetir y siguiente MUST usar el mismo cobro y las mismas validaciones que entrar desde el mapa.

**Transversales**

- **FR-027**: Las cuatro pantallas MUST obedecer el tema activo, la marca y los 4 idiomas, cambiando en vivo sin parpadeo.
- **FR-028**: Reglas de combate, balance y datos guardados MUST permanecer intactos, y las partidas existentes MUST seguir funcionando.
- **FR-029**: Texto ≥ 13 px, objetivos táctiles ≥ 44 px, contraste AA, foco visible, Escape y retorno de foco.
- **FR-030**: Nunca habrá dos escenas animadas pesadas activas a la vez.
- **FR-031**: Todo el arte y los nombres MUST ser propios.

### Key Entities

- **Banner**: presentación de un conjunto de premios existente: arte, lema y personajes destacados.
- **Carta revelada**: premio ya guardado, con distintivo y estado (pendiente, activada, canjeada).
- **Presentación de saga**: fondo por capas y estilo del camino de cada región.
- **Resumen de batalla**: lo otorgado en la última partida; dura hasta salir del resultado y no se guarda.

## Success Criteria *(mandatory)*

- **SC-001**: Desde el lobby se completa una tirada ×1 y se activa su premio en 5 toques o menos.
- **SC-002**: El 100 % de las tiradas comprobadas muestra lo mismo que queda guardado, también saltando o recargando.
- **SC-003**: «Saltar» enseña todos los resultados en menos de 0,5 s.
- **SC-004**: En todos los arcos, el coste mostrado coincide con el cobrado para todas las unidades.
- **SC-005**: En todas las victorias probadas, las monedas del resultado coinciden con el aumento del saldo.
- **SC-006**: Las 4 pantallas no tienen desplazamiento lateral de página ni controles fuera o solapados en los 12 tamaños de referencia y los 3 temas. El mapa puede desplazarse dentro de su marco.
- **SC-007**: Una batalla completa se juega en 390×844 y 844×390 sin girar el dispositivo.
- **SC-008**: Todas las acciones de las 4 pantallas pueden hacerse con teclado.
- **SC-009**: Al cambiar de tema, las 4 pantallas cambian sin recargar ni reiniciar la batalla.
- **SC-010**: Las pruebas existentes siguen en verde, con cambios solo donde comprueban la presentación sustituida.

## Assumptions

- Se conservan **6 gatos en batalla**. La barra de 10 del prototipo cambia la jugabilidad y necesita una spec de combate.
- El cañón conserva su efecto; los poderes de torreta del prototipo también quedan fuera.
- Sin garantía por acumulación de tiradas ni banners nuevos: sería un cambio de economía.
- Corregir el coste mostrado es un arreglo de presentación; el cobro no cambia. En arcos con descuento se podrá desplegar antes que ahora.
- «Ajustes de sonido» usa los ajustes existentes; no se añaden sonidos ni música.
- El arte se dibuja por código y reutiliza retratos y escenas; puede sustituirse por ilustraciones más tarde.
- La pantalla completa del navegador y el bloqueo de orientación no se fuerzan.

## Dependencies

- `046` (temas y marca), `047` (lobby, sagas), `048` (retratos, marcos, enemigos encontrados) y `051` (balance vigente).
- Después: `050` (reemplazo de héroes), `043` (rig de personajes) y una posible spec de combate para 10 gatos y poderes.
