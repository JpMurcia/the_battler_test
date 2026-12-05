# Feature Specification: Más eventos

**Feature Branch**: `master`
**Created**: 2026-12-04
**Status**: Implementada (2026-12-04)
**Input**: «Más eventos», sobre el calendario de la `061`

El motor no cambia. Dexie no cambia. No hay arte nuevo: las etapas usan enemigos y fondos que ya existen.

## Historias

### US1 — Jornada de Energía (P1)

1. **Dado** un miércoles, **entonces** entrar a cualquier etapa cuesta la mitad de energía de misión (redondeo hacia arriba, mínimo 1). El detalle de etapa y el resultado muestran el coste rebajado, y es el mismo que se cobra.

### US2 — Etapas especiales nuevas (P1)

1. **Ruta de Suministros** (martes y jueves): fácil; cada victoria da 1 Aceleración de Velocidad y 1 Energía Extra.
2. **Desafío del Coloso** (días 25–28 de cada mes): difícil, con enemigos del final del Capítulo 1; da un tesoro y 800 monedas.
3. **Noche de Faroles** (25–31 de octubre): enemigos voladores; da un tesoro.
4. **Festival de Primavera** (20–26 de marzo): enemigos rojos y de choque; da un tesoro.

### US3 — Verlo en el juego (P2)

1. La Jornada de Energía aparece en el lobby, en Eventos y en «Próximamente» como los demás eventos.

## Requisitos

- **FR-001**: `ENERGY_SALES` con el mismo calendario de la `061`; si coinciden varias, gana la rebaja mayor.
- **FR-002**: `getMissionEnergyCost` aplica la rebaja; lo mostrado y lo cobrado no pueden diferir.
- **FR-003**: Cada etapa nueva se gana por simulación con un equipo razonable del Capítulo 1 (`tests/unit/events`).
- **FR-004**: Nombres originales y textos en los cuatro idiomas.
- **FR-005**: Pruebas, tipos y lint en verde, también en un miércoles; `src/engine` sin cambios.

## Dónde está cada cosa

| Pieza | Archivo |
|---|---|
| Rebaja de energía | `src/data/energySale.ts`, `src/data/missionEnergyCost.ts` |
| Etapas | `src/data/events.ts` |
| Paneles | `src/screens/EventPanel.tsx`, `src/screens/lobby/QuickRail.tsx` |
