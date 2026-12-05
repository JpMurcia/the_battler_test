# Tasks: 061 — Calendario de eventos

**Formato**: `- [ ] T### [P] [US#] Descripción con ruta`.

- [x] T001 [US1] `src/data/calendar.ts`: `Recurrence`, `getActiveWindow`, `getNextWindow`; pruebas en `tests/unit/data/calendar.test.ts`.
- [x] T002 [US1] `events.ts` y `treasureFestival.ts` con `recurrence`; mayor multiplicador gana.
- [x] T003 [US1] Etapa «Noche de Luna Felina» con tesoro propio; textos en `content.ts`.
- [x] T004 [US1] `EventPanel`, `QuickRail` usan `getActiveWindow`.
- [x] T005 [US2] Sección «Próximamente» en `EventPanel`; claves `event.soon`, `event.starts`.
- [x] T006 Pruebas de Lobby y datos ajustadas; `npx tsc -b && npx vitest run && npm run lint`; `git diff --stat -- src/engine` vacío.
- [x] T007 Navegador: Eventos en 844×390.
- [x] T008 README: spec 061.
