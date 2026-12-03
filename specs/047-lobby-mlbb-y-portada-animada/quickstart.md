# Quickstart: verificación de la 047

`npx tsc -b`, `npx vitest run`, `npm run lint`; después `npm run dev`.

1. **Portada**: sin teclado y con él; puntero, táctil; Noticias y Ajustes vuelven a la portada; Enter entra. Con red lenta, se puede entrar antes de ver la escena (SC-008).
2. **Destinos**: los 14 de FR-002 en ≤ 2 toques; cerrar vuelve donde estaba.
3. **Escenario**: modo, héroe y fondo; recargar conserva; saga en `<` `>` y en el mapa.
4. **Tamaños**: los 9 de SC-002 × 3 temas: portada, lobby, formación abierta y cerrada, 15 paneles.
5. **Vertical**: todo utilizable; batalla muestra el aviso con marca e idioma.
6. **Movimiento reducido**: activar y desactivar con el juego abierto; dos capturas a 3 s iguales.
7. **Degradación**: lanzar el navegador sin WebGL; fondo fijo y funciones completas. Bloquear un sprite del héroe.
8. **Rendimiento**: 10 s midiendo `requestAnimationFrame`; React Profiler sin commits por fotograma; panel abierto y pestaña oculta → 0 dibujos.
9. **20 ciclos** lobby → batalla → lobby: un solo lienzo, sin avisos de contexto, unidades visibles.
10. **Partida antigua** sin `lobby`: arranca con valores por defecto y conserva todo.
11. **Marca** `zarpaReal` y 4 idiomas.
