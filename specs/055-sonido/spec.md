# Feature Specification: Sonido — música y efectos

**Feature Branch**: `master`

**Created**: 2026-12-04

**Status**: Implementada (2026-12-04)

**Input**: auditoría del 2026-12-03, punto «sonido»: «el juego no tiene audio; los controles de volumen de Ajustes no hacen nada. Añadir música y efectos de sonido originales que respeten los volúmenes guardados.»

El motor de combate, sus reglas y el esquema de guardado no cambian: los volúmenes ya se guardan desde `specs/004`.

## Problemas de partida

1. El juego no emite ningún sonido.
2. Ajustes y la pausa de batalla muestran «Volumen de música» y «Volumen de efectos», pero moverlos no cambia nada audible.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Los efectos de batalla se oyen (Priority: P1)

Durante una batalla el jugador oye lo que pasa: el despliegue de un gato, los golpes, las muertes, los golpes a una base, el disparo del cañón y el final con victoria o derrota.

**Why this priority**: La batalla es donde el jugador pasa más tiempo y donde el sonido da más información (algo llega a mi base, el cañón ya disparó).

**Independent Test**: Jugar una etapa con efectos al 100 % y música a 0: se oye cada tipo de evento de la lista y nada más.

**Acceptance Scenarios**:

1. **Given** una batalla en curso, **When** el jugador despliega un gato, **Then** suena el sonido de despliegue una vez.
2. **Given** una batalla en curso, **When** el jugador intenta desplegar sin energía suficiente o en recarga, **Then** suena un aviso corto distinto del de despliegue.
3. **Given** varias unidades se golpean a la vez, **When** caen muchos golpes en el mismo instante, **Then** se oyen como un conjunto legible, sin saturar ni distorsionar.
4. **Given** una batalla, **When** termina en victoria o en derrota, **Then** suena una fanfarria corta propia de cada resultado.

---

### User Story 2 - Música de fondo según la pantalla (Priority: P2)

El jugador oye una música en el lobby y los menús y otra distinta en la batalla, que cambian con un fundido al pasar de una a otra.

**Why this priority**: Da identidad al juego, pero no aporta información de juego como los efectos.

**Independent Test**: Con música al 100 %, ir de la portada al lobby, al mapa, a una batalla y al resultado: la música cambia donde corresponde, sin cortes bruscos ni dos músicas a la vez.

**Acceptance Scenarios**:

1. **Given** el lobby con música, **When** el jugador entra en una batalla, **Then** la música del lobby se desvanece y empieza la de batalla.
2. **Given** una batalla con música, **When** el jugador pausa, **Then** la música baja claramente de volumen, y al reanudar vuelve a su nivel.
3. **Given** cualquier pantalla con música, **When** la pestaña o la app pasa a segundo plano, **Then** el sonido se detiene, y al volver continúa.

---

### User Story 3 - Los controles de volumen funcionan (Priority: P1)

Los dos controles deslizantes de Ajustes y de la pausa cambian de verdad el volumen de la música y de los efectos, y el nivel elegido se mantiene entre sesiones.

**Why this priority**: Es el fallo visible que motivó la spec: hoy hay controles que no hacen nada.

**Independent Test**: Poner efectos a 0 y música al 50 %, recargar la página y jugar: no se oye ningún efecto y la música suena a la mitad.

**Acceptance Scenarios**:

1. **Given** Ajustes abierto, **When** el jugador mueve el control de efectos, **Then** oye un sonido de muestra al nuevo volumen mientras lo ajusta.
2. **Given** Ajustes con un volumen cambiado sin aplicar, **When** el jugador sale con «Volver», **Then** el volumen vuelve al que estaba guardado.
3. **Given** cualquier control a 0, **When** ocurre algo que lo usaría, **Then** no se oye nada de ese tipo.
4. **Given** la pausa de batalla, **When** el jugador mueve un control, **Then** el cambio se oye en ese momento y queda guardado.

---

### User Story 4 - Respuesta sonora en la interfaz (Priority: P3)

Los toques en botones, abrir y cerrar ventanas, reclamar recompensas, comprar, mejorar un gato y abrir cápsulas tienen un sonido corto. Al abrir una cápsula, el sonido de revelado es más vistoso cuanto mayor es la rareza.

**Why this priority**: Mejora la sensación de calidad, pero el juego se entiende sin ello.

**Independent Test**: Recorrer lobby, Tienda, Misiones y Cápsula con efectos al 100 %: cada acción de la lista tiene su sonido y ninguno se repite de forma molesta.

**Acceptance Scenarios**:

1. **Given** el lobby, **When** el jugador abre y cierra una ventana, **Then** suenan sonidos cortos de abrir y cerrar.
2. **Given** la Cápsula, **When** sale una unidad de rareza alta, **Then** su sonido de revelado se distingue del de una rareza común.
3. **Given** una recompensa reclamable, **When** el jugador la reclama, **Then** suena un sonido de recompensa.

---

### Edge Cases

- **Antes del primer toque**: el navegador no deja sonar nada hasta que el jugador interactúa. El juego no muestra errores, y la música empieza con el primer toque o tecla.
- **Sin soporte de audio** (navegador viejo, entorno de pruebas): el juego funciona igual, en silencio y sin errores en consola.
- **Muchos eventos a la vez** (decenas de golpes por segundo): hay un tope de sonidos simultáneos, y los repetidos del mismo tipo se agrupan.
- **«Reducir movimiento» activado**: no afecta al sonido; solo los volúmenes lo controlan.
- **Pantalla de error o de recuperación** (`specs/054`): sin música.
- **Batalla acelerada** (objeto de velocidad): los efectos siguen sonando con el tope de simultáneos, sin acelerarse ni desafinar.
- **Salir de la batalla a mitad**: la música de batalla se desvanece y no quedan efectos sonando en otra pantalla.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Todos los sonidos son originales del proyecto. No se copia música, efectos ni melodías reconocibles de otros juegos.
- **FR-002**: El volumen de música controla solo la música y el de efectos controla solo los efectos. Los dos van de 0 (silencio) a 100 %, y un cambio se oye en menos de un cuarto de segundo.
- **FR-003**: Los volúmenes guardados se aplican al abrir el juego. En Ajustes, el cambio se oye mientras se ajusta, y se guarda con «Aplicar» o se descarta con «Volver», igual que el tema. En la pausa se guarda al momento, como ya ocurre hoy.
- **FR-004**: En batalla suenan los efectos de: despliegue, despliegue rechazado, golpe, muerte de aliado, muerte de enemigo, golpe a base, cañón listo, disparo de cañón, victoria y derrota.
- **FR-005**: Hay dos músicas en bucle, una de lobby y menús y otra de batalla, con fundido de 0,5 a 1,5 s al cambiar. La portada y el resultado no rompen la música de forma brusca.
- **FR-006**: Pausar la batalla baja la música y detiene los efectos. Reanudar los devuelve a su estado anterior.
- **FR-007**: Pasar la pestaña o la app a segundo plano silencia todo; al volver, la música continúa.
- **FR-008**: En la interfaz suenan efectos al tocar botones, abrir y cerrar ventanas, reclamar, comprar, mejorar o evolucionar un gato y abrir cápsulas, con un revelado distinto para cada rareza.
- **FR-009**: Como mucho suenan 8 efectos a la vez. Un mismo efecto no se repite más de una vez cada 50 ms, y los golpes que superan el tope se descartan sin cortar los que ya suenan.
- **FR-010**: El sonido no carga nada desde la red ni retrasa el arranque del juego de forma perceptible.
- **FR-011**: Si el dispositivo no puede reproducir audio, el juego sigue funcionando en silencio y sin errores.
- **FR-012**: Añadir sonido no provoca renders de pantalla por cada fotograma de la batalla (Constitución § VI), y no cambia el motor de combate ni las reglas.

### Key Entities

- **Ajustes de sonido**: volumen de música y volumen de efectos (de 0 a 1), ya guardados por jugador. Esta spec no añade datos guardados.
- **Efecto de sonido**: sonido corto con nombre, ligado a un evento de juego o de interfaz, con su tope de repetición.
- **Pista de música**: bucle ligado a un contexto (lobby y menús, o batalla), con fundido de entrada y de salida.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Los 10 eventos de batalla de FR-004 y las 6 acciones de interfaz de FR-008 tienen un sonido audible con efectos al 100 %.
- **SC-002**: Con un volumen a 0, ese tipo de sonido no se oye en ninguna pantalla, también después de recargar.
- **SC-003**: Al mover un control de volumen, el cambio se oye en menos de 0,25 s.
- **SC-004**: En la batalla más cargada de unidades del Capítulo 1, el juego mantiene la misma fluidez con sonido que sin él, y el audio no se satura.
- **SC-005**: El juego sigue cargando y funcionando igual sin conexión, porque el sonido no pide nada a la red.
- **SC-006**: Pruebas, tipos y lint en verde, y `src/engine/` sin cambios.

## Assumptions

- **Origen de los sonidos**: se generan en el propio navegador a partir de notas y formas de onda definidas en el proyecto, sin archivos de audio. Así son originales, funcionan sin conexión, no pesan y no requieren licencias. Si más adelante se quieren sonidos grabados o generados con IA, irán en otra spec.
- **Estilo**: tono cartoon, alegre y corto, coherente con la biblia de arte. La música de batalla es más rápida que la del lobby.
- **Contextos de música**: lobby y menús comparten pista, incluidos el mapa, la galería y la Cápsula. Una pista propia para jefes queda fuera.
- **Por defecto**: música y efectos al 100 %, como ya guarda el perfil. No se añade un botón de silencio aparte; basta poner un control a 0.
- **Sin vibración**: la respuesta háptica en el celular queda fuera de alcance.
- **Verificación**: las pruebas automáticas comprueban qué sonido se pide y con qué volumen, sin reproducir audio real. La escucha se comprueba a mano en el navegador.

## Fuera de alcance

- Voces, sonidos grabados o generados con IA, y pistas por capítulo o por jefe.
- Botón de silencio rápido en el HUD y vibración.
- Torres de batalla, instalación en el celular y nombres de marca (otros puntos de la auditoría).

## Verificación

- 79 archivos y 1584 pruebas en verde (31 nuevas en `src/audio/`); tipos y lint sin errores; `src/engine` sin cambios.
- Render sin conexión de los 21 efectos y las 2 pistas: todos audibles y ninguno satura (pico máximo 0,74, el disparo del cañón).
- Navegador: el primer toque desbloquea el audio y arranca la música del lobby; abrir y cerrar ventanas suena; en batalla cambia la pista y suenan despliegue, rechazo, golpes, caídas, cañón listo y disparo; la pausa baja la música y guarda el volumen; abandonar vuelve a la música del lobby. Sin errores de consola.
- Sin comprobar a oído por el agente, ni victoria, derrota o Cápsula en el navegador (cubiertos por pruebas), ni en un celular real.
