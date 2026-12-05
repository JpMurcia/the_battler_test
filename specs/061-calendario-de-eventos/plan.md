# Plan: 061 — Calendario de eventos

## Decisiones

1. **Reglas por día local, no por hora UTC.** Un jugador espera que «el fin de semana» empiece a medianoche en su reloj. Se recorre día a día con `new Date(y, m, d)` (respeta cambios de horario), con un tope de 400 días.
2. **`recurrence` opcional junto a `timeWindows`.** Las fixtures de prueba con ventanas fijas siguen valiendo; los datos reales pasan a `timeWindows: []` + reglas.
3. **Un único helper** (`getActiveWindow` / `getNextWindow`) en `calendar.ts`. `isEventActive`, `getActiveTreasureFestival` y `getFestivalTimeRemainingMs` lo usan; las pantallas dejan de buscar en `timeWindows` a mano.
4. **Contenido.** Etapas de Fantasía pasa a días 1–10; la nueva Noche de Luna Felina (15–21) reutiliza enemigos existentes, así que no hace falta arte nuevo. Festival ×2 los fines de semana y Aniversario ×3 del 1 al 7 de diciembre.
5. **Festivales solapados**: gana el mayor multiplicador (FR-003), para que nunca se acumulen ×6.
