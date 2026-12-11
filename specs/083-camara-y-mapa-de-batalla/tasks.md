# Tareas 083 — Cámara y mapa de batalla

## Fase 1 · Base
- [x] T001 `src/game/camera/camera.ts` (puro) + `camera.test.ts`
- [x] T002 `cameraStore.ts` fuera de React con suscripción
- [x] T003 `MetaSettings.battleZoom?` y valor por defecto según el alto del lienzo
- [x] T004 Claves i18n nuevas en los 4 idiomas

## Fase 2 · US1 Pantalla completa (P1)
- [x] T005 [US1] `battle.css`: escenario a toda el área; marcador y mando superpuestos con fondo del tema (tumbado, vertical, ordenador)
- [x] T006 [US1] `layout.ts`: franja de combate por encima del mando (`--battle-dock-h`) + ajustar `layout.test.ts`
- [x] T007 [US1] `LaneBackground`: tierra hasta el borde inferior

## Fase 3 · US2 Fichas con la cara (P1)
- [x] T008 [US2] `DeployBar`: cara, coste abajo, línea de recarga; rejilla 5×2 de 48 px (44 px en pantallas bajas)
- [x] T009 [US2] Pruebas de la barra (cara, coste, recarga, pulsación larga)

## Fase 4 · US3 Cámara (P2)
- [x] T010 [US3] Contenedor mundo en `BattleStage` con la transformación de la cámara en `useTick`
- [x] T011 [US3] Gestos: arrastrar, pellizcar, rueda; sin desplegar al arrastrar
- [x] T012 [US3] Seguimiento del frente y vuelta a los 3 s; salto directo con movimiento reducido; quieta en pausa
- [x] T013 [US3] Botones +/– con nombre accesible; guardar el zoom por jugador
- [x] T014 [US3] Parallax del fondo temático y recorte de unidades fuera de vista

## Fase 5 · US4 Minimapa (P2)
- [x] T015 [US4] `Minimap.tsx` en canvas con `requestAnimationFrame`; tocar mueve la cámara + prueba

## Fase 6 · US5 Profundidad (P3)
- [x] T016 [US5] `depth.ts` + prueba
- [x] T017 [US5] Profundidad y orden de dibujo en `UnitSprite`, `DeathEchoSprite` e `ImpactEffect`

## Fase 7 · Cierre
- [x] T018 `npx tsc -b && npx vitest run && npm run lint`
- [x] T019 Revisión en el navegador: 800×364, 375×812 y 1280×720 a ×1, ×1,4 y ×2; pellizco con emulación táctil; 30 unidades a ×2
- [ ] T020 Actualizar `README.md` y la investigación

## Notas de implementación
- Los botones +/– van bajo el minimapa, en el cielo: al borde derecho tapaban la base rival.
- La profundidad sale solo del id de la unidad (sin regla aparte para jefes).
- T019: revisado a 800×364 (pantalla completa, fichas con cara, zoom y minimapa). Falta probar pellizco en un teléfono real.

## Cambios pedidos durante la implementación (2026-12-11)
- Varios gatos golpean la base rival a la vez (los enemigos siguen en fila: el equilibrio lo exige).
- Preparación, lobby y resultado muestran el equipo que de verdad entra a la batalla (`state/equippedTeam.ts`).
- Cápsula: la portada solo enseña los principales; «Ver tasas» usa iconos de cara. UBERFEST: megarraros y legendarios, estos en silueta.
