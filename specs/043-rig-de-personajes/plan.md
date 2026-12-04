# Implementation Plan: Personajes por piezas para todo el catálogo

**Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

## Summary

`src/game/cats/catKit.ts` reúne las herramientas de dibujo y `buildCat`; cada tanda es un archivo de datos. El montaje, las texturas y los retratos de la 050 se amplían con tipos de cuerpo y piezas de forma.

## Constitution Check

- `src/engine/` y Dexie intactos; § III por tipo de cuerpo; § VI igual que en la 050 (`useTick`, refs, texturas compartidas).

## Decisiones

- Un borrador de tanda no entra en `CAT_ART` hasta su aprobación: el juego sigue con el respaldo.
- El arte se carga aparte del arranque si supera el límite de descarga de FR-014.
- La forma se resuelve al dibujar (del progreso del jugador), sin tocar `BattleUnit`.

## Medidas de rendimiento

40 unidades en batalla, antes (figuras simples) y después (piezas), Chromium a 1280×720.

| Tanda | Renderizador | Antes | Después |
|---|---|---|---|
| 1 (15 tipos) | Software | 27,35 ms | 28,2 ms (+3 %) |
| 2, tipos 1–10 | Software | 23,3 ms | 25,6 ms (+10 %) |
| 2, tipos 6–15 | Software | 26,0 ms | 27,5 ms (+6 %) |
| 2, tipos 10–19 | Software | 33,3 ms | 32,6 ms (−2 %) |
| 2, 19 tipos a la vez | Software | 26,9 ms | 30,5 ms (+13 %) |
| 3, enemigos 1–10 | Software | 24,4 ms | 30,4 ms (+25 %) |
| 3, enemigos 10–19 | Software | 34,4 ms | 37,8 ms (+10 %) |
| 2, 10 tipos (los tres grupos) | GPU de escritorio | 0,16 ms | 0,20 ms |

Por software, cuatro de los cinco grupos de 10 tipos de las tandas 2 y 3 superaban el 5 % de FR-014.

### Corrección (T010)

El suavizado múltiple (MSAA) del lienzo costaba más que los personajes, cuyas piezas ya vienen suavizadas. `shouldAntialias` lo reserva para pantallas de densidad baja con tarjeta gráfica. Misma prueba, antes = figuras simples con MSAA:

| Grupo de 10 tipos | Antes | Después |
|---|---|---|
| Aliados 1–10 | 24,3 ms | 17,4 ms (−28 %) |
| Aliados 10–19 | 34,8 ms | 21,5 ms (−38 %) |
| Enemigos 1–10 | 25,0 ms | 17,4 ms (−30 %) |
| Enemigos 10–19 | 32,9 ms | 24,6 ms (−25 %) |

Sin ese cambio, las piezas siguen costando más que las figuras (enemigos 1–10 sin MSAA: 14,8 → 17,5 ms). Con GPU de escritorio y MSAA activo: 0,16 → 0,20 ms (aliados) y 0,21 → 0,23 ms (enemigos), de 16,7 disponibles; ahí el porcentaje pasa del 5 %, así que FR-014 no se cumple en términos relativos; son centésimas de milisegundo y el autor aceptó la excepción el 2026-12-03.

Código de personajes: 40 KB comprimido, sin imágenes nuevas. Probado en un móvil real por el autor el 2026-12-03 («funciona bien»), sin medir milisegundos.
