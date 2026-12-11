# Spec 078 — Rivales propios y animación viva

Arte aprobado en `docs/design/early-enemies-sheet.html` (2026-12-10).

- Los niveles 1 y 2 y dos eventos dejan de usar gatos aliados como rivales: Chucho Gruñón, Tortuga Muralla, Comadreja Ratera, Jabalí Bruto, Lagarto Solar y Armadillo Acorazado, con las mismas estadísticas que el gato al que relevan (el balance no cambia). El Armadillo es el jefe del nivel 2.
- Todas las unidades se aplastan y estiran desde los pies, rebotan al andar, arrastran cola y cabeza y miran alrededor en reposo (`catMotion.ts`). Con movimiento reducido no cambia nada.
- La galería de enemigos los muestra como no encontrados hasta verlos en batalla. No toca `src/engine/` ni Dexie.
