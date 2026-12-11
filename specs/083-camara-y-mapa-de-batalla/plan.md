# Plan 083 — Cámara y mapa de batalla

Spec: `spec.md`. Maqueta aprobada: `docs/design/battle-camera-mockup.html` (secciones 1 y 2). No toca `src/engine/` ni sube la versión de Dexie.

## Idea central

Hoy todo el carril se dibuja ajustado a `app.screen` (`src/game/graphics/layout.ts`). Se mantiene ese cálculo como **mundo a zoom ×1** («todo el campo»), y todo lo que vive en el mundo (`LaneBackground`, `BaseTower`, `UnitSprite`, `DeathEchoSprite`, `ImpactEffect`, disparo del cañón) pasa a un `<pixiContainer>` **mundo** cuya escala y posición pone la cámara en `useTick`. Así, a ×1 se ve exactamente lo de hoy y el resto de componentes casi no cambian.

## 1. Pantalla completa (US1 · FR-001–FR-003)

- `src/screens/battle/battle.css`: `.battle-screen` deja de repartir filas. El escenario (`.battle-stage`) ocupa toda el área (`grid-area: 1 / 1 / -1 / -1`). El marcador (`.battle-hud`) se superpone arriba y el mando (cañón · fichas · energía) abajo, con `--ui-surface-glass` semitransparente. Igual en vertical y en ordenador.
- `layout.ts`: `LANE_Y_FRACTION` pasa de 0,68 a un valor que deja la franja de combate por encima del mando. Se calcula con la altura real del mando (variable CSS `--battle-dock-h`, leída una vez por cambio de tamaño), con 0,6 de referencia y franja de profundidad incluida.
- `LaneBackground`: la tierra bajo la franja se dibuja hasta el borde inferior (ahí descansa el mando), con el tono del tema.

## 2. Fichas con la cara (US2 · FR-004)

- `DeployBar.tsx`: `UnitPortrait face` en lugar del cuerpo entero; coste en banda inferior; recarga como línea (`.deploy-card__cd`, ancho desde el mismo valor de medio segundo que ya se lee, sin renders extra).
- CSS: rejilla 5×2 de 48 px (44 px en pantallas ≤ 320 px de alto); el cañón y la energía a los lados, compactos.

## 3. Cámara (US3 · FR-005–FR-008)

- `src/game/camera/camera.ts` (puro, con pruebas): estado `{ centerX, zoom, mode: 'follow' | 'manual', lastGestureAt }` y funciones `clampCamera`, `zoomAround`, `panBy`, `followTarget`, `cameraTransform(screen, laneY)` → `{ x, y, scale }`. El suelo queda a la misma altura de pantalla en cualquier zoom (`y = laneY · (1 − zoom)`).
- `src/game/camera/cameraStore.ts`: objeto mutable fuera de React (como los refs del audio) + suscripción para el minimapa y los controles de zoom.
- `BattleStage.tsx`: `<pixiContainer ref={worldRef}>` envolviendo la escena; un `useTick` aplica `cameraTransform`. En pausa no avanza el seguimiento.
- Gestos en el contenedor DOM del lienzo (`.battle-stage__canvas`): arrastrar con un puntero, pellizcar con dos, rueda; `touch-action: none` solo en el lienzo. El mando está fuera del lienzo, así que arrastrar nunca despliega.
- Seguimiento: unidad propia más adelantada (o la base propia); vuelve al modo seguir a los 3 s sin gestos. Con `prefersReducedMotion()` (spec 082) salta sin deslizar.
- Botones +/– (DOM, en el borde derecho, a media altura) con nombre accesible.
- `MetaSettings.battleZoom?: number` (opcional, sin migración); por defecto ×1,4 si el lienzo mide ≤ 500 px de alto, ×1 en otro caso.
- El fondo temático (`ThemedBackdrop`, DOM) se desplaza al 30 % de la cámara (parallax) con un `transform` escrito por ref.
- Recorte: `cullable = true` en las unidades para no dibujar las que quedan fuera.

## 4. Minimapa (US4 · FR-009)

- `src/screens/battle/Minimap.tsx`: un `<canvas>` pequeño bajo el marcador, dibujado en `requestAnimationFrame` desde `useGameStore.getState()` y `cameraStore` (sin selectores, cero renders por fotograma). Tocar o arrastrar sobre él fija `centerX` y pasa a modo manual. `role="slider"` con `aria-label` y `aria-valuetext` («vista en el centro del campo»), actualizado solo al soltar.

## 5. Profundidad (US5 · FR-010)

- `src/game/graphics/depth.ts` (puro): `getUnitDepth(instanceId)` → 0…1 estable (hash del id). Jefes por fases (spec 071) al fondo.
- `UnitSprite`, `DeathEchoSprite`: `y += depth · DEPTH_BAND · visualScale`; el contenedor mundo con `sortableChildren` y `zIndex = depth` (los de delante tapan a los de detrás). Barras de vida y anillo siguen a la unidad.
- `ImpactEffect`: usa la profundidad de la unidad golpeada.

## i18n

`battle.zoomIn`, `battle.zoomOut`, `battle.minimap`, `battle.minimapValue` en `es`, `en`, `zh`, `fr`.

## Pruebas

- `tests/unit/game/camera.test.ts`: límites, zoom alrededor de un punto, seguimiento, suelo fijo en pantalla, vuelta a seguir a los 3 s.
- `tests/unit/game/depth.test.ts`: estable por id, dentro de la franja, orden.
- `tests/unit/game/layout.test.ts`: se ajusta a la nueva altura de la franja (a ×1, el carril sigue entero en pantalla).
- `tests/unit/battle/deployBar*.test.tsx`: cara, coste, línea de recarga, pulsación larga.
- `tests/unit/battle/minimap.test.tsx`: tocar mueve la cámara; nombre accesible.
- Manual: 800×364, 375×812, 1280×720 con zoom ×1, ×1,4 y ×2; pellizco con el emulador táctil; 30 unidades a ×2.
- Verificación: `npx tsc -b && npx vitest run && npm run lint`.

## Constitución

- § VI: cámara, minimapa, parallax y profundidad por `useTick`, refs y `requestAnimationFrame`; ninguna suscripción de React por fotograma.
- Tema: estilos nuevos solo con `--ui-*`.
- Datos: `battleZoom` opcional, sin migración.
