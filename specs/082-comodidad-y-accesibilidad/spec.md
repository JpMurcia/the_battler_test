# Feature Specification: Comodidad y accesibilidad

**Feature Branch**: `082-comodidad-y-accesibilidad`
**Created**: 2026-12-10
**Status**: Implemented
**Input**: Mejoras rápidas de `docs/auditoria-usabilidad-ux.md`: texto legible y escalable, reducir movimiento, recordar velocidad, vibración y avisos breves.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Leer el juego en el teléfono (Priority: P1)

Un jugador con el teléfono tumbado lee etiquetas, costes y temporizadores sin acercarse la pantalla. Si le cuesta, sube el tamaño del texto en Ajustes.

**Why this priority**: el texto de 10 px es el hueco de mayor impacto de la auditoría y afecta a todas las pantallas.

**Independent Test**: abrir cada pantalla a 800×364 y comprobar que ningún texto mide menos de 12 px; cambiar a 130 % y comprobar que nada se corta ni se solapa en lobby, batalla, mapa, héroes y cápsulas.

**Acceptance Scenarios**:

1. **Given** cualquier pantalla con el tamaño 100 %, **When** se mide el texto visible, **Then** ninguno es menor de 12 px.
2. **Given** Ajustes abierto, **When** el jugador elige 115 % o 130 % y aplica, **Then** todo el texto de la interfaz crece en esa proporción y la elección se conserva al reabrir el juego.
3. **Given** el tamaño 130 % en batalla, **When** se juega una etapa, **Then** la barra de despliegue, las vidas y el cañón siguen visibles y pulsables sin tapar el campo.

---

### User Story 2 - Jugar sin mareo ni destellos (Priority: P2)

Un jugador sensible al movimiento activa «Reducir movimiento y destellos» en Ajustes, aunque su teléfono no tenga activada esa opción.

**Why this priority**: es una pauta básica de accesibilidad y el juego ya sabe reducir movimiento; solo falta el interruptor.

**Independent Test**: con la opción del sistema apagada, activar el interruptor y comprobar en batalla y en la apertura de cápsulas que no hay sacudidas, retroceso del cañón ni destellos a pantalla completa.

**Acceptance Scenarios**:

1. **Given** el interruptor activado y el sistema sin preferencia, **When** una base recibe un golpe o se abre una cápsula, **Then** no hay sacudida, retroceso ni destello; el cambio de estado se sigue viendo (vida, carta revelada).
2. **Given** el sistema pide movimiento reducido, **When** el jugador abre Ajustes, **Then** el juego ya se comporta como reducido y el interruptor indica que lo pide el sistema.
3. **Given** el interruptor apagado y el sistema sin preferencia, **Then** las animaciones son las de siempre.

---

### User Story 3 - La velocidad se queda como la dejé (Priority: P2)

Un jugador que siempre juega a x2 no tiene que pulsarlo en cada batalla.

**Independent Test**: elegir x2, terminar la batalla, entrar en otra (y reabrir el juego): sigue en x2.

**Acceptance Scenarios**:

1. **Given** el jugador eligió x2 en una batalla, **When** entra en la siguiente, **Then** empieza en x2.
2. **Given** el juego se cierra y se reabre, **When** empieza una batalla, **Then** usa la última velocidad elegida.
3. **Given** un jugador local distinto en el mismo dispositivo, **Then** tiene su propia velocidad recordada.

---

### User Story 4 - Sentir la batalla en la mano (Priority: P3)

En la APK, el teléfono vibra suave al desplegar un gato, cuando golpean la base propia y al ganar o perder. Se puede apagar.

**Independent Test**: en un teléfono Android con la APK, desplegar, recibir un golpe en la base y terminar la etapa; apagar la vibración en Ajustes y repetir sin vibración. En el navegador no ocurre nada ni aparece error.

**Acceptance Scenarios**:

1. **Given** vibración activada en la APK, **When** se despliega un gato, **Then** hay un pulso corto.
2. **Given** la base propia recibe golpes seguidos, **Then** vibra como mucho una vez cada medio segundo.
3. **Given** victoria o derrota, **Then** hay un patrón distinto para cada una.
4. **Given** vibración desactivada o un dispositivo sin vibración, **Then** no vibra y el juego funciona igual.

---

### User Story 5 - Saber qué acaba de pasar (Priority: P3)

Cuando algo ocurre sin cambiar de pantalla (se guardó, falta energía, se recibió una recompensa), aparece un aviso breve abajo que se va solo.

**Independent Test**: intentar entrar en una etapa sin energía, reclamar una misión y guardar ajustes; cada caso muestra un aviso con el mismo aspecto que desaparece solo.

**Acceptance Scenarios**:

1. **Given** el jugador intenta jugar sin energía suficiente, **Then** aparece «Energía insuficiente» con cuánto falta o cuánto queda para tenerla.
2. **Given** el jugador reclama una recompensa, **Then** aparece qué recibió y cuánto.
3. **Given** el jugador aplica Ajustes o se hace una copia de seguridad, **Then** aparece «Guardado».
4. **Given** varios avisos seguidos, **Then** se muestran en cola, como mucho dos a la vez, sin tapar la barra de despliegue ni botones principales.
5. **Given** un lector de pantalla activo, **Then** el aviso se anuncia sin mover el foco.

### Edge Cases

- Texto a 130 % con idiomas largos (francés) en botones estrechos: el texto se ajusta en dos líneas o se abrevia con su etiqueta completa disponible; nunca se corta sin forma de leerlo.
- Cambiar el tamaño de texto en mitad de una pantalla abierta: se aplica al aplicar Ajustes, sin recargar.
- Batalla en pausa: no vibra ni muestra avisos de recompensa hasta reanudar.
- Avisos durante la batalla: solo los imprescindibles; los de recompensa esperan a la pantalla de resultado.
- Copia de seguridad antigua sin estos ajustes: al restaurar se usan los valores por defecto.
- Etapas con reglas que fijan la velocidad (si existen): la regla manda, pero no borra la preferencia guardada.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Ningún texto de la interfaz puede mostrarse por debajo de 12 px al tamaño 100 %.
- **FR-002**: Ajustes MUST ofrecer tamaño de texto 100 %, 115 % y 130 %; la elección escala todo el texto de la interfaz HTML y los textos dibujados en el campo de batalla.
- **FR-003**: Ajustes MUST ofrecer el interruptor «Reducir movimiento y destellos». El movimiento queda reducido si el interruptor está activo **o** el sistema lo pide.
- **FR-004**: Con movimiento reducido no hay sacudidas de pantalla o base, retrocesos, destellos a pantalla completa ni parallax del lobby; las transiciones se sustituyen por fundidos cortos o cambios directos.
- **FR-005**: La velocidad de batalla elegida (x1/x2) MUST guardarse por jugador y usarse al empezar cada batalla.
- **FR-006**: En la APK, el juego MUST vibrar al desplegar, al recibir daño la base propia (máx. una vez cada 0,5 s) y al ganar o perder, con patrones distintos de victoria y derrota.
- **FR-007**: Ajustes MUST ofrecer apagar la vibración; el interruptor solo se muestra donde la vibración está disponible.
- **FR-008**: Debe existir un único sistema de avisos breves usado por todas las pantallas, con aspecto tomado del tema activo, duración de 2–4 s, cola de como mucho 2 visibles y anuncio a lectores de pantalla.
- **FR-009**: Los avisos MUST cubrir al menos: energía insuficiente, recompensa recibida y guardado.
- **FR-010**: Todos los textos nuevos MUST existir en los 4 idiomas.
- **FR-011**: Los nuevos ajustes MUST guardarse por jugador, incluirse en la copia de seguridad y tener valores por defecto al cargar datos antiguos.
- **FR-012**: La función MUST NOT cambiar resultados de combate ni romper datos guardados existentes.

### Key Entities

- **Preferencias de comodidad** (por jugador): tamaño de texto (100/115/130), reducir movimiento (sí/no), vibración (sí/no), última velocidad de batalla (x1/x2).
- **Aviso breve**: tipo (información, éxito, advertencia), texto, duración.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 0 textos por debajo de 12 px en las pantallas principales a 100 %.
- **SC-002**: A 130 %, 0 textos cortados o solapados en lobby, batalla, mapa, héroes, cápsulas y ajustes a 800×364 y 375×812.
- **SC-003**: Con movimiento reducido, 0 sacudidas o destellos en una etapa completa y en una tirada de cápsulas.
- **SC-004**: Un jugador que juega a x2 hace 0 pulsaciones extra de velocidad en 5 batallas seguidas.
- **SC-005**: El 100 % de los intentos de jugar sin energía y de reclamar recompensas muestran un aviso.
- **SC-006**: El ritmo de la batalla no baja con la vibración y los avisos activos.

## Assumptions

- Los valores por defecto son: texto 100 %, reducir movimiento apagado (pero se respeta el sistema), vibración encendida en la APK, velocidad x1 la primera vez.
- La vibración solo se ofrece en la APK de Android; en el navegador el interruptor no aparece.
- El aviso «Guardado» se muestra en acciones explícitas del jugador (aplicar ajustes, copia de seguridad), no en cada guardado automático.
- La escala de texto no cambia el tamaño de los dibujos de los personajes, solo el texto.
- La APK no se compila hasta que el usuario lo pida.
- Quedan fuera: modo daltónico, confirmación de gastos, barrido de etapas y notificaciones (mejoras medianas de la auditoría).
