# Spec 071 — Jefes por fases

Origen: `docs/ideas/opciones-de-contenido.md`, opción 9.

## Historias

- **US1 — El jefe se enfurece.** En la etapa del jefe de cada arco, y en sus versiones de modo (estrellas, torre), el jefe pasa por dos fases:
  - Al 50 % de vida se vuelve un 20 % más rápido.
  - Al 25 % gana un 10 % más de daño y de velocidad.

  Cada fase ocurre una sola vez. Se suma a la barrera de base (020) y a los refuerzos por vida de base (012).
- **US2 — Se ve.** El HUD muestra «¡Furia! N» con la fase alcanzada. El detalle de la etapa en el mapa avisa de que el jefe va por fases.

## Requisitos

- **FR-001**: Usa la regla `enrage` de la 066 (motor: un bucle opcional que multiplica daño y velocidad). Las fórmulas de combate no cambian.
- **FR-002**: Los valores se afinaron con la simulación de la 051. Con daño ×1,25 en la primera fase, el equipo de referencia ya no ganaba la etapa 48 del Capítulo 1 a nivel 15. Los valores finales mantienen verdes la simulación y las pruebas de los capítulos 2 y 3.
