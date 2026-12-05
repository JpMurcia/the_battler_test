# Plan: 064 — Mundo Felino

## Decisiones

1. **Modelo puro** (`src/screens/map/world/worldModel.ts`): estación por región, lugares de 8 etapas, estado y tesoros por lugar. Probado sin DOM.
2. **Geometría pura** (`worldGeometry.ts`): manchas de tierra, ruta suave y distribuciones horizontal/vertical, las mismas del mockup.
3. **Arte SVG en JSX** (`WorldArt.tsx`) con colores en `worldPalette.ts`, porque la política de tokens prohíbe colores literales en `.tsx`.
4. **El estado «mundo/lugar» vive en `LevelSelectScreen`**, para que Atrás cierre primero el detalle, luego el lugar y por último la pantalla.
5. **Orientación por `ResizeObserver`** del marco del mapa (sin observador, horizontal): solo re-renderiza al cambiar de tamaño.
6. **Panel de etapa sin cambios** (`StageDetail`): la vista de lugar solo elige la etapa.
