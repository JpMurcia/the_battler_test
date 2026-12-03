# Quickstart

1. `npx tsc -b && npx vitest run && npm run lint`; `git diff --stat -- src/engine` vacío.
2. `npm run dev`. Con partida nueva: portada, hub, mapa, batalla, resultado y cada panel del dock en Citadel Gold.
3. Ajustes: elige Sky Anime → cambia al instante; Volver → vuelve Citadel Gold. Repite con Escape y cerrar. Elige Comic Battle → Aplicar → recarga: sigue activo.
4. Repite el paso 2 en los otros dos temas, en los tamaños de SC-007. Consola sin errores.
5. En DevTools, escribe `themeId: 'roto'` en la tabla `settings` y recarga: Citadel Gold.
6. Cambia `ACTIVE_BRAND` a `BRANDS.zarpaReal`: no queda ningún nombre de la marca anterior; revierte.
7. Emula movimiento reducido y fuentes bloqueadas.
