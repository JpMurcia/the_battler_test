# Feature Specification: Instalación en el celular y modo sin conexión

**Feature Branch**: `master`

**Created**: 2026-12-04

**Status**: Implementada (2026-12-04)

**Input**: auditoría del 2026-12-03, punto «instalación»: el juego no se puede instalar en el celular ni abrir sin conexión. No hay manifiesto de app ni caché propia, y las cuatro familias de letra vienen de un servicio externo, así que sin red el juego no abre o sale con letras de reserva. «Empieza con la spec de instalación y modo sin conexión.»

El juego ya no necesita servidor para jugar (Constitución § V): la partida vive en el dispositivo. Esta spec hace que también lo que se descarga (páginas, código, letras, iconos y dibujos) se quede en el dispositivo. El motor, las reglas y el guardado no cambian.

## Clarifications

### Session 2026-12-04

- Q: ¿Dónde se publica el juego con conexión segura? → A: Solo en la red de casa, desde el PC, con un certificado propio en el que cada teléfono confía (FR-013 a FR-015). Nada de GitHub Pages ni otra dirección pública.

## Problemas de partida

1. **No se puede instalar.** En el celular el juego vive en una pestaña del navegador, con la barra de direcciones ocupando espacio de la batalla. No hay icono en la pantalla de inicio.
2. **Sin red no abre.** En el metro, en un avión o con datos agotados, el juego no carga, aunque la partida guardada está en el teléfono.
3. **Las letras dependen de otro sitio.** Los títulos y textos usan cuatro familias que se piden a un servicio externo en cada visita. Sin red, o si ese servicio tarda, el juego sale con letras del sistema y cambian las medidas de la interfaz.
4. **El guardado puede borrarse solo.** El navegador puede vaciar los datos de un sitio poco usado cuando le falta espacio. Para un juego instalado eso significaría perder la partida sin aviso.
5. **Hoy el celular entra por la red de casa y sin conexión segura** (`vite preview --host`). Los navegadores solo permiten instalar y guardar para usar sin red en sitios con conexión segura, así que con el método actual ninguna de las dos cosas funcionaría en el teléfono. El juego seguirá solo en la red de casa (decisión del usuario, 2026-12-04), pero con conexión segura.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Jugar sin conexión (Priority: P1)

Un jugador que ya abrió el juego una vez con red lo vuelve a abrir sin conexión, y todo funciona igual: el inicio, el lobby, las batallas, la Cápsula, los ajustes, el sonido y su partida guardada.

**Why this priority**: Es el valor central de la spec. Un juego sin servidor que no abre sin red pierde su mayor ventaja, y en el celular es el caso más común.

**Independent Test**: Abrir el juego con red y esperar a que termine de cargar. Cortar la red (modo avión) y recargar. El juego abre, se juega una etapa completa y el resultado se guarda.

**Acceptance Scenarios**:

1. **Given** el juego abierto una vez con red, **When** se abre sin conexión, **Then** carga hasta el lobby con la partida del jugador.
2. **Given** el juego sin conexión, **When** el jugador recorre todas las pantallas y juega una etapa, **Then** nada falta: dibujos, iconos, letras y sonido son los mismos que con red.
3. **Given** el juego sin conexión, **When** el jugador gana una etapa y vuelve a abrir el juego, **Then** el progreso se conserva.
4. **Given** el juego sin conexión, **When** se mira cualquier texto, **Then** usa las mismas letras que con red, sin saltos de tamaño al cargar.

---

### User Story 2 - Instalar el juego en el celular (Priority: P1)

El jugador añade el juego a la pantalla de inicio. Desde ahí se abre con su propio icono, a pantalla completa, sin barra del navegador y en la orientación que tenga el teléfono.

**Why this priority**: Es la otra mitad del punto de la auditoría y lo que hace que el juego se sienta como una app y no como una página.

**Independent Test**: En un Android con Chrome, instalar el juego desde el navegador y abrirlo desde el icono. En un iPhone con Safari, seguir las indicaciones del juego para añadirlo a la pantalla de inicio y abrirlo.

**Acceptance Scenarios**:

1. **Given** un navegador que permite instalar, **When** el jugador abre Ajustes, **Then** ve un botón «Instalar juego» que abre el diálogo de instalación del sistema.
2. **Given** un navegador que no ofrece diálogo (Safari en iPhone), **When** el jugador abre Ajustes, **Then** ve en su idioma los pasos para añadirlo a la pantalla de inicio.
3. **Given** el juego ya instalado o abierto desde el icono, **When** se abre Ajustes, **Then** no ofrece instalarlo otra vez.
4. **Given** el juego instalado, **When** se abre desde el icono, **Then** ocupa toda la pantalla sin barra del navegador, respeta las zonas seguras (muesca, barra de gestos) y se ve igual en vertical y en horizontal.
5. **Given** el juego instalado, **When** está abriéndose, **Then** la pantalla de arranque usa el icono y el color de fondo del juego, no un destello blanco.
6. **Given** el juego instalado, **When** el jugador lo busca entre sus apps, **Then** tiene un icono propio y original, nítido en cualquier forma de máscara (redonda, cuadrada, con gotas).

---

### User Story 3 - Actualizar sin perder la partida ni cortar una batalla (Priority: P2)

Cuando hay una versión nueva del juego, el jugador la recibe sin hacer nada especial, sin perder su partida y sin que la recarga le corte una batalla.

**Why this priority**: Un juego guardado en el dispositivo puede quedarse para siempre en una versión vieja, o cambiar de golpe en mitad de una partida. Ninguna de las dos cosas es aceptable, pero solo pasan cuando se publica algo nuevo.

**Independent Test**: Con el juego abierto en el lobby, publicar una versión nueva. Aparece el aviso; al aceptarlo, el juego se recarga en la versión nueva con la partida intacta. Repetir con una batalla en curso: el aviso no aparece hasta salir de ella.

**Acceptance Scenarios**:

1. **Given** una versión nueva descargada, **When** el jugador está fuera de una batalla, **Then** ve un aviso discreto «Nueva versión lista» con el botón «Actualizar».
2. **Given** una versión nueva descargada, **When** el jugador está en una batalla, **Then** no ve el aviso hasta llegar al resultado o al lobby.
3. **Given** el aviso, **When** el jugador lo ignora, **Then** el juego sigue funcionando y la versión nueva se aplica sola la próxima vez que el juego se abra desde cero.
4. **Given** una actualización aplicada, **When** el juego vuelve a abrir, **Then** la partida, los ajustes y el idioma son los mismos de antes.
5. **Given** una versión nueva, **When** termina de aplicarse, **Then** ya no queda guardada ninguna copia de la versión anterior que ocupe espacio.

---

### User Story 4 - La partida no se borra sola (Priority: P2)

El juego pide al navegador que trate su partida como datos que el jugador quiere conservar, para que no la borre por falta de espacio.

**Why this priority**: Instalar y jugar sin red da poco si el navegador puede vaciar la partida. La copia de seguridad que exporta la partida es otro punto de la auditoría; esto solo evita el borrado automático.

**Independent Test**: Abrir el juego en un navegador que lo permita y comprobar que el almacenamiento del sitio queda marcado como persistente.

**Acceptance Scenarios**:

1. **Given** un navegador que permite pedir almacenamiento persistente, **When** el jugador termina su primera etapa o instala el juego, **Then** el juego lo pide una sola vez.
2. **Given** que el navegador lo niega o no lo permite, **When** sigue la partida, **Then** el juego funciona igual y no insiste ni muestra errores.

---

### Edge Cases

- **Primera visita sin red:** el juego no se puede abrir porque nunca se descargó. El navegador muestra su propio aviso; no hay nada que el juego pueda hacer.
- **Primera visita con red lenta que se corta a la mitad:** la próxima vez con red se termina de guardar lo que falte. Un juego a medio guardar no se sirve como si estuviera completo.
- **Sin red y con la pestaña ya abierta:** el juego sigue funcionando; ninguna pantalla depende de la red.
- **Espacio lleno en el dispositivo:** si no se puede guardar la copia para usar sin red, el juego funciona igual con red y no muestra errores.
- **Navegador sin soporte** (muy antiguo, modo privado que lo bloquea): el juego funciona como hoy, con red, sin botón de instalar.
- **Modo de desarrollo:** mientras se programa, nada se guarda para usar sin red, para que cada cambio se vea al instante.
- **Dos pestañas abiertas al llegar una versión nueva:** ninguna se recarga sola; cada una muestra el aviso.
- **Error de carga (`specs/054`):** «Reintentar» sigue funcionando sin red usando lo guardado.
- **Pantalla de Noticias:** su contenido ya viene con el juego; no pide nada a la red.
- **Fuera de casa:** el juego instalado se juega igual, porque no necesita el PC. Las versiones nuevas solo llegan con el teléfono en la red de casa y el PC sirviendo el juego.
- **PC apagado estando en casa:** el teléfono abre la copia guardada sin errores, igual que sin red.
- **Teléfono que no marcó el certificado como confiable:** el navegador muestra su aviso de seguridad, y la instalación o el uso sin red pueden no funcionar. Las instrucciones del proyecto explican el paso que falta.
- **Certificado caducado o regenerado:** cada teléfono tiene que volver a confiar en él. Mientras tanto, el juego ya instalado sigue abriéndose con la copia guardada.
- **Cambia la dirección del PC en la red:** el navegador la trata como otro sitio, sin la partida anterior. Por eso FR-014 exige una dirección fija.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tras una primera visita completa con red, el juego abre y se juega entero sin conexión: todas las pantallas, dibujos, iconos, letras, sonido y la partida guardada.
- **FR-002**: El juego no hace ninguna petición a sitios externos. Las cuatro familias de letra actuales viajan con el juego y se ven igual con y sin red.
- **FR-003**: El juego se puede instalar en Android, en iPhone y en el escritorio. Instalado, se abre a pantalla completa sin barra del navegador, en cualquier orientación y respetando las zonas seguras.
- **FR-004**: El juego tiene nombre corto, nombre completo, color de fondo y color de tema propios para la instalación y la pantalla de arranque, a juego con el tema por defecto.
- **FR-005**: El juego tiene un icono original (sin arte ni nombres de otros juegos) en todos los tamaños que piden Android, iPhone y el escritorio, incluida una versión que soporta las máscaras de Android sin cortar el dibujo. Antes de integrarlo se presenta en una hoja de diseño para que el usuario lo apruebe.
- **FR-006**: Ajustes muestra «Instalar juego» cuando el navegador ofrece instalar, y los pasos para añadirlo a la pantalla de inicio en Safari del iPhone. No muestra nada de esto si el juego ya está instalado o si el navegador no lo permite.
- **FR-007**: Cuando hay una versión nueva, el jugador ve el aviso «Nueva versión lista» con «Actualizar», nunca durante una batalla. Si lo ignora, la versión nueva se aplica al volver a abrir el juego. Actualizar nunca toca la partida ni los ajustes.
- **FR-008**: Al aplicar una versión nueva se borran las copias de versiones anteriores.
- **FR-009**: El juego pide una sola vez al navegador que no borre su partida por falta de espacio, después de la primera etapa terminada o al instalarlo. Si lo niega, no insiste.
- **FR-010**: Todos los textos nuevos (botón, pasos de instalación, aviso de versión) se muestran en los cuatro idiomas (`specs/054`) y usan los tokens de la interfaz (`--ui-*`).
- **FR-011**: Durante el desarrollo no se guarda nada para usar sin red.
- **FR-012**: El motor de combate, las reglas, las migraciones del guardado y el rendimiento de la batalla no cambian (Constitución § V y § VI).
- **FR-013**: El juego se sirve solo en la red de casa, desde el PC, con conexión segura, la única forma en que los navegadores permiten instalar y jugar sin red. No se publica en ninguna dirección pública. El certificado es propio del proyecto y cada teléfono lo marca como confiable una sola vez, siguiendo instrucciones del proyecto para Android y para iPhone. Con eso no aparece ningún aviso de seguridad al abrir el juego.
- **FR-014**: La dirección del juego en la red de casa es siempre la misma. El navegador guarda la partida y la instalación por dirección, así que una dirección nueva empezaría con una partida vacía y otro icono.
- **FR-015**: Un solo comando del proyecto prepara el certificado (si falta o caducó) y sirve la versión publicable en la red de casa con conexión segura. El servidor de desarrollo de `localhost` sigue como hoy.

### Key Entities

- **Versión del juego**: el conjunto de páginas, código, letras, iconos y dibujos de una publicación. Se guarda entera en el dispositivo y se sustituye entera por la siguiente.
- **Datos de instalación**: nombre, iconos, colores y forma de abrirse que el sistema usa para mostrar el juego como app.
- **Partida guardada**: ya existe (Constitución § V). Esta spec no la cambia; solo pide que el navegador no la borre.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Con la red cortada, el juego abre hasta el lobby en menos de 3 segundos en un celular de gama media, tras una primera visita con red.
- **SC-002**: Con la red cortada, se completa una etapa del Capítulo 1 y se recorren todas las pantallas sin ningún recurso que falte.
- **SC-003**: Al abrir el juego, cero peticiones salen hacia sitios distintos del propio juego.
- **SC-004**: El juego se instala y se abre desde el icono en Android (Chrome) y en iPhone (Safari), a pantalla completa y en las dos orientaciones.
- **SC-005**: Una auditoría de app instalable del navegador da el juego como instalable, sin avisos de manifiesto ni de iconos.
- **SC-006**: Tras publicar una versión nueva, el jugador la está usando como mucho en la segunda vez que abre el juego, con la partida intacta.
- **SC-007**: Lo que el juego guarda para usar sin red no ocupa más de 15 MB.
- **SC-008**: Pruebas, tipos y lint en verde, y `src/engine/` sin cambios.
- **SC-009**: En un teléfono que ya confía en el certificado, abrir el juego desde la red de casa no muestra ningún aviso de seguridad.
- **SC-010**: Con las instrucciones del proyecto, preparar un teléfono nuevo (confiar en el certificado, abrir el juego e instalarlo) lleva menos de 5 minutos.

## Assumptions

- **Letras**: las cuatro familias actuales tienen licencia libre que permite distribuirlas con el juego. Se incluyen solo los pesos que se usan hoy.
- **Icono**: un gato original del estilo de las unidades por piezas (`specs/043`), sobre el color del tema por defecto. Se sigue la costumbre del proyecto de enseñar una hoja antes de integrarlo.
- **Nombre**: se usa el nombre actual del proyecto. El cambio de nombre y marca es otro punto (Fase 14 del roadmap) y solo tendrá que tocar los datos de instalación.
- **Actualización**: se avisa y se deja decidir al jugador, en lugar de recargar solo, porque una recarga a mitad de batalla perdería la batalla en curso (que no se guarda, Constitución § V).
- **Sonido**: ya se genera en el dispositivo (`specs/055`), así que no necesita archivos.
- **Navegadores**: se apunta a las versiones actuales de Chrome en Android, Safari en iPhone y Chrome o Edge en el escritorio.
- **Red de casa**: el juego se sirve desde el PC del usuario solo en la red de casa, como hoy. El PC conserva la misma dirección, por ejemplo con una reserva en el router, y el certificado la incluye. Si la dirección cambiara, se rehace el certificado.
- **Certificado**: lo firma una autoridad local creada para el proyecto, que se instala en cada teléfono una sola vez. La clave privada de esa autoridad nunca entra en el repositorio.
- **PC servidor**: un PC con Windows, que es el entorno actual del proyecto.

## Fuera de alcance

- Copia de seguridad y restauración de la partida (otro punto de la auditoría).
- Sincronizar la partida entre dispositivos o con una cuenta (Constitución § V).
- Notificaciones, recordatorios y tareas en segundo plano.
- Publicar en tiendas de apps (Google Play, App Store).
- Publicar el juego en una dirección pública de internet, como GitHub Pages (descartado por el usuario el 2026-12-04).
- Cambio de nombre y marca (Fase 14 del roadmap).
- Actualizar el contenido de Noticias (otro punto de la auditoría).

## Verificación

- Icono aprobado por el usuario el 2026-12-04 (opción B, «Atigrado»).
- 85 archivos y 1627 pruebas en verde (32 de `tests/unit/pwa/`, nuevas); tipos y lint sin errores; `src/engine` y el esquema de Dexie sin cambios.
- `npm run verify:offline` (Chromium con Playwright): 120 archivos y 2,01 MB guardados para jugar sin red (SC-007); Chrome da el juego por instalable sin errores de manifiesto (SC-005); con la red cortada llega al lobby en unos 200 ms, sin peticiones a otros sitios y con las cuatro letras cargadas (SC-001 en escritorio, SC-003).
- Dos versiones seguidas en Chromium: aparece el aviso, «Actualizar» pasa a la versión nueva, queda una sola copia guardada y la partida sigue intacta (SC-006).
- Navegador a 1280×720 y 375×812: la sección Instalar de Ajustes abre el diálogo del navegador y desaparece; con un agente de iPhone muestra los tres pasos de Safari; el aviso de versión sale arriba, bajo la barra superior, y no en batalla.
- `npm run movil` en el PC: crea la autoridad y el certificado para la IP de la red de casa (192.168.1.5, `pc.local`), no los rehace en la segunda ejecución y sirve `/certificado-casa.crt`; las claves privadas no se sirven y quedan fuera del repositorio.
- Sin probar: teléfonos reales (certificado, instalación en Android y iPhone, pantalla completa en las dos orientaciones, modo avión y tiempo de preparación: SC-001 en celular, SC-002 completo, SC-004, SC-009, SC-010), la instalación real desde una ventana del navegador, el camino «Luego» con reapertura en frío en un navegador real y los 12 tamaños × 3 temas para el aviso.
