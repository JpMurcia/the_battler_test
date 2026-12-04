# Tasks: 058 — Copia de seguridad, noticias y primeros pasos

**Formato**: `- [ ] T### [P] [US#] Descripción con ruta`.

## US1 — Copia de seguridad

- [x] T001 [US1] `src/save/backup.ts`: `exportSave`, `serializeSave`, `parseSave`, `importSave`, `backupFileName`, `downloadSave`.
- [x] T002 [P] [US1] Pruebas `tests/unit/save/backup.test.ts`: ida y vuelta completa, rechazo de archivo ajeno, dañado y de versión nueva sin escribir nada, copia antigua sin tablas nuevas.
- [x] T003 [US1] `src/save/BackupSection.tsx` en Ajustes: guardar, elegir archivo, confirmar con fecha, mensajes de error y de éxito. Textos en `translations.ts`.

## US2 — Noticias

- [x] T004 [US2] `src/data/news.ts`: quitar el reskin neón y añadir las novedades de noviembre y diciembre.
- [x] T005 [US2] `src/i18n/content.ts`: títulos y textos en inglés, chino y francés. `NewsPanel`: icono y destino de cada una.
- [x] T006 [P] [US2] Prueba: toda noticia tiene traducción en los tres idiomas.

## US3 — Primeros pasos

- [x] T007 [US3] `settings.tutorial` opcional en `src/db/index.ts` (en `DEFAULT_SETTINGS`) y `useMetaStore` (`markTutorialStep`, `updateTutorial`).
- [x] T008 [US3] `src/tutorial/firstSteps.ts` puro + pruebas `tests/unit/tutorial/firstSteps.test.ts`.
- [x] T009 [US3] `src/tutorial/FirstStepsCard.tsx` en el lobby; abrir la Cápsula marca su paso.
- [x] T010 [US3] `src/tutorial/BattleTips.tsx` en `BattleScreen`, con pausa mientras está abierto.
- [x] T011 [US3] «Repetir la guía» en Ajustes.
- [x] T012 [P] [US3] Pruebas de componente: guía en el lobby, consejos en la batalla.

## Cierre

- [x] T013 `npx tsc -b && npx vitest run && npm run lint`; `git diff --stat -- src/engine` vacío.
- [x] T014 Navegador: Ajustes (guardar y cargar), Buzón, guía y consejos en vertical y horizontal y en los tres temas.
- [x] T015 README: spec 058, punto 8 de «Qué falta».
