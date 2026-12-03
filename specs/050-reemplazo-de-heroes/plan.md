# Implementation Plan: Reemplazo de los héroes por gatos

**Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

## Summary

`src/game/cats/catArt.ts` describe los doce gatos como piezas SVG en un lienzo de 300×300 con puntos de giro. La batalla y el lobby las convierten una vez en texturas compartidas por unidad y las mueven por transformaciones; los retratos usan el mismo SVG en el DOM.

## Constitution Check

- `src/engine/` y Dexie intactos (§ V, § VI): solo cambia la capa de dibujo.
- § III: reposo, marcha y ataque por piezas.
- § VI: `useTick` y refs; ninguna textura nueva por copia.

## Decisiones

- El color principal es el pelaje y se valida contra el art bible; pasa a ser también el del diseño de respaldo.
- Sombra plana de una capa, recortada a la forma; sin degradados.
- El cuerpo se dibuja con escala uniforme y pies fijos: los `hero_*` se estiraban al ancho de colisión.
- Puerta de revisión: la lámina (T003) se aprueba antes de T004.
