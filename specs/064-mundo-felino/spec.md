# Feature Specification: Mundo Felino (mapa de capítulos por lugares y estaciones)

**Feature Branch**: `master`
**Created**: 2026-12-04
**Status**: Implementada (2026-12-04)
**Input**: mockup aprobado `docs/design/world-map-mockup.html` («Aprobado, intégralo»)

Solo presentación: el motor, los datos de etapas y Dexie no cambian.

## Historias

### US1 — El capítulo es un mundo (P1)

1. **Dado** un capítulo (1, 2 o 3) en Selección de Nivel, **entonces** se ve el Mundo Felino: 6 lugares con su monumento (Puerto Bigote, Bosque Ovillo, Dunas del Arenero, Montes Cascabel, Ciudad Lata, Fortaleza de la Máscara), unidos por una ruta. Lo recorrido va en dorado y el gato del jugador marca el lugar en curso.
2. Cada capítulo es una estación del mismo mundo: Capítulo 1 primavera, 2 otoño, 3 invierno (colores y partículas).
3. Un capítulo sin abrir muestra el mundo con candados y un aviso.

### US2 — Entrar a un lugar (P1)

1. **Cuando** toca un lugar abierto, o «Continuar», **entonces** ve el panorama del lugar con sus 8 etapas en un camino (completadas, actual, bloqueadas, jefe), sus tesoros y un botón para volver al mundo. Atrás también vuelve.
2. **Cuando** toca una etapa, **entonces** se abre el panel de etapa de siempre («¡Atacar!»).

### US3 — Eventos como islas (P2)

1. En el mar del mundo hay hasta 3 islas de evento: las abiertas brillan y abren su etapa; las próximas muestran cuándo abren.

## Requisitos

- **FR-001**: Los lugares agrupan las etapas de la región en tramos de 8, en orden de `LEVELS`; el estado sale de `getLevelState`.
- **FR-002**: El prólogo (`imperio-de-los-gatos`) y cualquier región sin estación siguen con el mapa de nodos.
- **FR-003**: Horizontal y vertical con distribución propia; sin re-render por fotograma (animaciones CSS); respeta «reducir movimiento».
- **FR-004**: Colores de ilustración en un `.ts`; la interfaz usa tokens `--ui-*`/`--bc-*`.
- **FR-005**: Nombres en los cuatro idiomas; pruebas, tipos y lint en verde.
