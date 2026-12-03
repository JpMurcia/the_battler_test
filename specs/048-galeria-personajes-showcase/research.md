# Research

1. **Ficha en portal a `document.body`.** Los paneles recortan y crean contexto de posición (`backdrop-filter`); anidar impide la pantalla completa. Los eventos de React atraviesan portales: el diálogo interior detiene Escape y Tab.
2. **Reutilizar `LobbyStage`.** La del lobby ya está en pausa con un panel abierto, así que nunca hay dos tickers activos. Riesgo a comprobar: destruir un renderer no debe dañar las texturas del otro (caché por renderer, 047).
3. **Escenas en SVG/DOM.** Permiten miniaturas baratas sin más lienzos; el arte ilustrado entra por `image`.
4. **Escenas vistas en `settings.seenScenes`.** Campo opcional, mismo patrón que `lobby` y `themeId`.
5. **Tope y coste de nivel** se exportan de `useMetaStore` para no duplicar reglas; su lógica no cambia.
6. **Filtros por rasgo o habilidad excluyen lo bloqueado**: si no, filtrar revelaría datos (SC-008).
