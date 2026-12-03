# Tasks: Lobby y portada animada

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

**Tests**: Vitest, escritos antes de cada implementación. [P]: archivos distintos, sin dependencias abiertas.

## Phase 1: Foundational

- [X] T001 Test que falle con dos renderers y `unitFactory.ts` con caché por renderer; comprueba dos batallas seguidas en el navegador y anota el resultado en research 3.
- [X] T002 [P] Test y `formatDuration`; sustituye los `formatCountdown` de Hub y selección de nivel.
- [X] T003 [P] Test y `useNow`: limpia el intervalo al desmontar.
- [X] T004 [P] Tests de `db` y store: fila antigua sin `lobby` hidrata; escritura parcial conserva lo demás; aplicar Ajustes no la pierde. Añade `lobby?` a `SettingsRow` y `MetaSettings`.
- [X] T005 Test y `lobbyPreferences.ts` (`resolveLobby`) con toda la tabla de data-model.
- [X] T006 [P] Test y `sagas.ts`; etiquetas de región compartidas con `LevelSelectScreen`.
- [X] T007 [P] `UnitPortrait` con sprite y respaldo.

## Phase 2: US1 — Zonas del lobby (P1) 🎯 MVP

- [X] T008 [US1] Actualiza `HubScreen.test.tsx` y `AppFlow.test.tsx` solo en los nombres de research 9 y añade: 14 destinos en ≤ 2 toques, NP, indicaciones y cierre en pila.
- [X] T009 [P] [US1] Test y `TopBar`: recursos, progreso de rango (antes, entre y tras umbrales), Noticias, Ajustes.
- [X] T010 [P] [US1] Test y `QuickRail`: evento activo/inactivo/terminado en vivo, expedición en curso → lista, promoción rotatoria.
- [X] T011 [P] [US1] Test y `FormationDrawer`: equipo, vacío, combos, taller, `aria-expanded`.
- [X] T012 [P] [US1] Test y `Dock` + `PrepPanel`: destinos e indicaciones.
- [X] T013 [US1] `BattleCta`, `lobby.css` y montaje en `HubScreen` con la pila de paneles intacta; textos en 4 idiomas.

## Phase 3: US2 — Cualquier teléfono (P1)

- [X] T014 [US2] Test: `data-screen`; el aviso solo en batalla, con marca e idioma. Implementa en `App`, `index.css` e `index.html`.
- [X] T015 [US2] `lobby.css` vertical, bajo y estrecho, áreas seguras y cajón plegado por defecto.
- [X] T016 [US2] Barrido Playwright de SC-002; corrige paneles, selección de nivel y resultado en vertical.

## Phase 4: US3 — Escenario (P2)

- [X] T017 [P] [US3] Tests y `poses.ts`, incluido movimiento reducido.
- [X] T018 [P] [US3] Test y `backdrops.ts`: 3 fondos completos en los 3 temas.
- [X] T019 [US3] `LobbyStage`, `LobbyBackdrop`, `LobbyHero`, `LobbyDiorama`: `useTick` + refs, pausa, densidad máxima 2, cambio de tema.
- [X] T020 [US3] Test y `LazyStage` + `StageBoundary`: error, sin WebGL y carga pendiente muestran el fondo fijo.
- [X] T021 [US3] Tests y `StageControls` + `LobbySettingsPanel`: modo, héroe obtenido, fondo; se guarda al elegir; teclado y deslizamiento.

## Phase 5: US4 — Saga de destino (P2)

- [X] T022 [US4] Tests: flechas, una sola saga, saga guardada o inexistente; la selección de nivel abre en ella. Implementa en `BattleCta` y `LevelSelectScreen`.

## Phase 6: US5 — Portada (P2)

- [X] T023 [US5] Tests: emblema, Jugar/Continuar, Noticias con indicación, Ajustes en panel y retorno.
- [X] T024 [US5] `TitleScreen` con escena, patrulla, parallax y emblema; usable antes de cargar.

## Phase 7: Cierre

- [X] T025 `npx tsc -b`, `npx vitest run`, `npm run lint`; `git diff --stat -- src/engine` sin cambios; 967 pruebas previas más las nuevas.
- [X] T026 Quickstart 6 a 9: movimiento reducido, sin WebGL, rendimiento y 20 ciclos, con cifras anotadas aquí.
- [X] T027 Quickstart completo, 3 temas; README y § 7 de la skill al día.

**Cifras (T026, 2026-12-03)**: NVIDIA RTX 5060, 1280×720: mediana 59,9 fps, p95 16,7 ms; React confirma 12 veces en 10 s (los relojes de 1 s). Con GPU por software: 30 fps. Panel abierto y pestaña oculta: 0 dibujos en 2 s. 20 ciclos: 1 lienzo y unidades visibles. Sin WebGL, sin sprites y con la escena retrasada 8 s: todo utilizable. Barrido de 9 tamaños × 3 temas × portada, lobby, 15 paneles y mapa: 0 recortes o solapes. Sin medir: teléfono físico y muesca real.

**Orden**: Phase 1 → 2 → 3; 4, 5 y 6 tras la 2 (6 necesita T019 y T020); 7 al final.
