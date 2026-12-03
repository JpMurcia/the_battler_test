# Tasks

- [X] T001 Arte por piezas de los doce gatos (`src/game/cats/catArt.ts`)
- [X] T002 Prueba de límites: color, piezas, puntos de giro, unicidad
- [X] T003 Lámina: grande, 64 px y silueta. Aprobada por el usuario el 2026-12-03
- [X] T004 [US1] Medir el rendimiento actual con 40 unidades
- [X] T005 [US1] Texturas compartidas y gestos de reposo, marcha y ataque
- [X] T006 [US1] Batalla, espejo enemigo, eventos y eco de derrota
- [X] T007 [US2] Retratos, lobby, ficha, Cápsula y resto de pantallas
- [X] T008 [US2] Retirar `public/sprites`, `spriteAssets.ts`, `spriteKey` y `scripts/copy-sprites.mjs`
- [X] T009 [US3] Pruebas, 12 tamaños × 3 temas, movimiento reducido y rendimiento
- [X] T010 Art bible, README y estado

## Medidas

- Rendimiento con 40 unidades, navegador de escritorio sin GPU: 26,1 ms por fotograma antes y 26,9 ms después (+3 %); una hoja de texturas por gato.
- Retirados 9,8 MB de `public/sprites`.
- 12 tamaños × 3 temas en Cápsula, mapa, batalla y resultado sin avisos nuevos; galería, ficha, lobby y portada vistos en 1280×720, 390×844 y 320×568 con el tema dorado.
- No probado en un teléfono real.
