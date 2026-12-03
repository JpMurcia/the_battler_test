# Implementation Plan: Cápsula cinemática, mapa, batalla y resultado

**Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

## Summary

Las cuatro pantallas se rehacen en React con `--ui-*`. Solo la apertura de la cápsula usa Pixi (carga diferida); el fondo del mapa, los banners y la batalla reutiliza las capas del lobby dibujadas en SVG.

## Constitution Check

- `src/engine/` y Dexie intactos.
- § VI: el HUD lee el store con selectores redondeados (sin render por fotograma); la apertura se anima con `useTick` y refs; el parallax del mapa escribe en refs.
- Un solo ticker Pixi activo: el lobby se detiene con un panel abierto y se desmonta en batalla.

## Decisiones

- `getDeployCost` (data/sagaArcs) es la única regla de coste: la usan el cobro y la barra.
- `state/stageEntry.ts` es la única entrada a etapa: mapa, reinicio y resultado. Usa el coste por arco que ya cobraba `spendMissionEnergy`.
- La energía de misión solo se recuperaba al recargar; `refreshMissionEnergy` aplica la misma fórmula con la app abierta, para que el tiempo mostrado sea cierto.
- `state/battleRewards.ts` otorga y devuelve la diferencia real entre antes y después; vive en `useGameStore.battleSummary` y no se guarda.
- Los nodos de evento van en una franja aparte: en el mapa tapaban una etapa.
- Información de unidad: pulsación larga, modo información y tecla I.
