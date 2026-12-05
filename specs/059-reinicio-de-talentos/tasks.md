# Tasks: 059 — Reinicio de talentos

**Formato**: `- [ ] T### [P] [US#] Descripción con ruta`.

- [x] T001 [US1] `getTalentRefund` y `TALENT_RESPEC_REFUND_RATE` en `src/data/talents.ts`; pruebas en `tests/unit/data/talents.test.ts`.
- [x] T002 [US1] `resetTalents(catId)` en `useMetaStore`; pruebas: reembolso exacto, persistencia tras `hydrate`, gato sin puntos o no poseído devuelve `false`, se puede reelegir otro rasgo.
- [x] T003 [US1] Botón «Reiniciar talentos» y confirmación en `TalentsSection`; textos en `translations.ts`.
- [x] T004 [P] [US1] Prueba de componente en `tests/unit/shared/UnitDetailPanel.test.tsx`.
- [x] T005 `npx tsc -b && npx vitest run && npm run lint`; `git diff --stat -- src/engine` vacío.
- [x] T006 Navegador: Mejorar › Talentos en vertical y horizontal.
- [x] T007 README: spec 059, punto 5 de «Qué falta».
