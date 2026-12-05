# Feature Specification: Calendario de eventos

**Feature Branch**: `master`
**Created**: 2026-12-04
**Status**: Implementada (2026-12-04)
**Input**: README «Qué falta»: calendario de eventos general (Fase 25 del plan técnico), «Calendario de eventos»

El motor no cambia. Dexie no cambia: el calendario es solo datos y funciones puras.

## Problema de partida

El banner de la `014` y el festival de la `032` tienen ventanas fijas que terminan el 31-12-2026. Después de esa fecha el juego se queda sin eventos para siempre, y no existe nada que se repita.

## Historias

### US1 — Eventos que vuelven solos (P1)

1. **Dado** cualquier fin de semana, **entonces** el Festival de Tesoros (×2 monedas) está activo de sábado 00:00 a lunes 00:00, hora local.
2. **Dado** los días 1–10 de cualquier mes, **entonces** está abierta la etapa especial «Etapas de Fantasía».
3. **Dado** los días 15–21 de cualquier mes, **entonces** está abierta la nueva etapa especial «Noche de Luna Felina», con su propio tesoro.
4. **Dado** del 1 al 7 de diciembre, **entonces** está activo el «Aniversario Felino» (×3 monedas).

### US2 — Ver qué viene (P2)

1. **Cuando** abre Eventos, **entonces** además de los activos ve «Próximamente»: cada evento no activo con el tiempo que falta para que empiece.

## Requisitos

- **FR-001**: Reglas `weekly` (días de la semana), `monthly` (rango de días del mes) y `yearly` (mes + rango), por días completos en la hora local del dispositivo. Los días seguidos forman una sola ventana.
- **FR-002**: Las ventanas fijas (`timeWindows`) siguen funcionando igual y tienen prioridad.
- **FR-003**: Si coinciden dos festivales, cuenta el de mayor multiplicador; no se multiplican entre sí.
- **FR-004**: Lobby, Eventos, mapa, entrada a etapa y recompensas usan el mismo cálculo (`getActiveWindow`).
- **FR-005**: «Próximamente» en los cuatro idiomas; nombres originales (no se copian nombres de otros juegos).
- **FR-006**: Pruebas, tipos y lint en verde; `src/engine` sin cambios.

## Fuera de alcance

- Eventos descargados de un servidor (no hay backend).
- Notificaciones del sistema al empezar un evento.

## Dónde está cada cosa

| Pieza | Archivo |
|---|---|
| Reglas y ventanas | `src/data/calendar.ts` |
| Banners y festivales | `src/data/events.ts`, `src/data/treasureFestival.ts` |
| Próximamente | `src/screens/EventPanel.tsx` |
