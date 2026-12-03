# Implementation Plan: Balance de la progresión

**Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

## Summary

`src/data/unitLevels.ts` reúne nivel efectivo, multiplicador, coste y tope. `getEffectiveCatStats` recibe el nivel efectivo y lo usan el despliegue y la ficha. Oleadas del Capítulo 1 por tramos de 8 etapas en `levels.ts`. La simulación vive en `tests/unit/balance/` y usa el store y el motor reales.

## Constitution Check

- `src/engine/` intacto (§ VI) y balance en `src/data/` (§ IV).
- Sin cambios en Dexie: el nivel efectivo y el tope se derivan (§ V).
- Textos nuevos en los 4 idiomas.

## Decisiones

- Tope por id de arco, no por posición en la lista: el mayor escalón otorgado.
- La simulación prueba tres estrategias de despliegue y se queda con la mejor; secuencia aleatoria fija.
- Equipo de referencia: 10 unidades sin gacha ni mejoras de base; 5 a nivel 1, 4, 6, 7, 9 y 11 por tramo (tres victorias por etapa anterior) y nivel 15 para el jefe. Forma Evolucionada desde nivel 10.
