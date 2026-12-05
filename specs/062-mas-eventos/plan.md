# Plan: 062 — Más eventos

## Decisiones

1. **Un efecto nuevo, no más multiplicadores de monedas.** Los fines de semana y diciembre ya pagan más; una rebaja de energía cambia cuánto se juega, no cuánto se gana.
2. **Rebaja en `getMissionEnergyCost`**, el único sitio que decide el coste mostrado y el cobrado (`049` FR-026). Recibe `nowMs` opcional (por defecto `Date.now()`).
3. **Contenido sin arte.** Cuatro etapas con enemigos del Capítulo 1; `region` propia para su pestaña en el mapa. Los tesoros de evento no entran en ningún set: cuentan en Radar de Tesoro como el de la `014`.
4. **Pruebas independientes del día.** Se pasa la suite con la rebaja forzada al día actual para comprobar que ninguna prueba depende de que no sea miércoles.
