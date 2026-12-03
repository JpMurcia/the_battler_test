# Tasks: Sistema de diseño y plantilla de temas

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [quickstart.md](./quickstart.md)

**Tests**: Vitest, escritos antes de cada implementación. [P]: archivos distintos, sin dependencias abiertas.

## Phase 1: Foundational

- [X] T001 Crea `src/theme/types.ts` (`ThemeId`, `ThemeTokens`, `ThemePreset`) según data-model.md.
- [X] T002 [P] Test y `src/theme/contrast.ts`: parseo hex/rgba, composición sobre lienzo y razón WCAG (blanco/negro 21:1).
- [X] T003 Test de presets: 3 ids únicos, claves completas, FR-008 en todos los pares texto/superficie y rarezas, sin `Orbitron` ni negro puro, `resolveTheme` con id válido, ausente y desconocido.
- [X] T004 Crea los 3 presets y `presets/index.ts` hasta pasar T003; ajusta los colores que no lleguen y anótalo en research.md.
- [X] T005 Test y `src/theme/applyTheme.ts`: escribe cada `--ui-*`, `data-theme` y `color-scheme`; aplicar otro tema no deja restos.

## Phase 2: US1 — Sin neón (P1) 🎯 MVP

- [X] T006 [US1] Amplía `tests/unit/theme/designTokens.test.ts`: toda `var(--ui-*)` usada existe en los presets; `theme.css` sin `Orbitron`; glows transparentes.
- [X] T007 [US1] Convierte `src/theme.css` en alias (data-model.md), con respaldo hex en los 7 colores de información; rarezas y fondos desde `--ui-*`.
- [X] T008 [US1] `index.html`: fuentes nuevas, sin Orbitron, `lang="es"`. `main.tsx`: `applyTheme(resolveTheme())` antes de montar.
- [X] T009 [US1] Revisa en navegador todas las pantallas en Citadel Gold; corrige estados que dependían del resplandor.

## Phase 3: US2 — Selector (P1)

- [X] T010 [P] [US2] Tests de `db` y `useMetaStore`: fila antigua sin `themeId` hidrata; `updateSettings({ themeId })` persiste; los demás ajustes no cambian.
- [X] T011 [US2] Añade `themeId?: string` a `SettingsRow` y `MetaSettings`.
- [X] T012 [US2] Tests y `src/theme/ThemeContext.tsx`: tema guardado, `preview`, reversión, valor por defecto sin proveedor. Envuelve `App`, aplicando en layout effect.
- [X] T013 [US2] Tests de `SettingsScreen`: grupo de radios con 3 temas y nombre accesible, previsualiza, aplica, revierte al volver y al desmontar.
- [X] T014 [US2] Implementa el selector con muestra de paleta por tema, objetivos ≥ 44 px, transición anulada con movimiento reducido y textos en 4 idiomas.

## Phase 4: US3 — Marca (P2)

- [X] T015 [P] [US3] Tests y `src/theme/brandConfig.ts`: `classic` y `zarpaReal` completas, respaldo a español.
- [X] T016 [US3] Sustituye los literales de nombre, monedas, expedición, taller y rarezas en pantallas, paneles, `news.ts` e i18n; `document.title` desde la marca.
- [X] T017 [US3] Test: no quedan literales de marca en `src/screens` ni `src/i18n`; `TitleScreen` y paneles renderizados con `zarpaReal`.

## Phase 5: Cierre

- [X] T018 Biblia de arte: la UI sigue `--ui-*` y la skill; el mundo no cambia. Actualiza § 7 de la skill.
- [X] T019 `npx tsc -b`, `npx vitest run`, `npm run lint`; `git diff --stat -- src/engine` vacío; 893 pruebas previas más las nuevas.
- [X] T020 Quickstart completo en 3 temas y tamaños de SC-007; README al día.

**Orden**: Phase 1 → 2 → 3 → 4 → 5. US3 solo depende de Phase 1.
