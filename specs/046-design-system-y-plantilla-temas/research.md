# Research: Sistema de diseño y plantilla de temas

1. **Un origen de valores.** Los presets TS (`src/theme/presets/`) son la única definición de `--ui-*`; se escriben en `document.documentElement`. Alternativa descartada: duplicarlos en CSS, que exigiría mantener dos listas.
2. **Migración por alias.** Las pantallas usan unos 80 `--bc-*`. Se redefinen en `theme.css` como alias de `--ui-*`, sin tocar cada pantalla (FR-003). Las pantallas nuevas (047+) usan `--ui-*` directamente.
3. **Colores de información.** `unitDesigns.test.ts` lee 7 hex de `theme.css` para que las unidades no los repitan. Los alias los conservan como respaldo, `--bc-cyan: var(--ui-accent-info, #22d3ee)`: el test sigue vigente sin cambios y los hex solo se usan si falta el tema. Pixi sigue usando `teamColors.ts`, que no lee CSS.
4. **Resplandores.** `--bc-glow-*` pasa a `transparent`: se retira el neón sin editar cada `box-shadow`. El estado ya se distingue por borde y color; se comprueba en pantalla.
5. **Primer pintado.** `main.tsx` aplica el tema por defecto antes de montar React. `App` no pinta pantallas hasta `isHydrated`, así que el tema guardado se aplica en un layout effect antes de la primera pantalla. No se usa `localStorage` (Constitución § V: Dexie es la persistencia).
6. **Persistencia.** `themeId?: string` opcional en `SettingsRow` y `MetaSettings`. No es índice: no hace falta versión 16 de Dexie ni migración.
7. **Previsualización.** El tema efectivo es `preview ?? guardado`. El efecto de limpieza del selector borra `preview` al desmontar, lo que cubre Volver, cerrar y Escape. El contexto tiene valor por defecto inocuo: los tests que renderizan pantallas sueltas no necesitan `ThemeProvider`.
8. **Contraste.** Función pura que compone la superficie translúcida sobre el lienzo y calcula WCAG. Los colores del prototipo que no lleguen se ajustan en el preset y se documentan; no se relaja el umbral.
9. **Marca e idioma.** `brandConfig.ts` guarda `{ es, en?, zh?, fr? }` y reutiliza la regla de respaldo de `translate`. Los tipos internos (`Megarraro`…) no cambian, solo su etiqueta. Cada literal visible se sustituye; un test busca los literales de marca restantes en `src/screens` y `src/i18n`.
10. **Fuentes.** Cinzel, Outfit, Baloo 2 y Plus Jakarta Sans por Google Fonts con `display=swap` y respaldo de sistema. Se elimina Orbitron. Inter se elimina si nada la usa.
11. **Contraste de botones.** `--bc-text-on-accent` deja de ser fijo: cada tema define `--ui-text-on-accent`, porque los acentos de Sky y Comic son oscuros.

## Resultado de la implementación

- Acentos, rarezas y textos tenues del prototipo se ajustaron (aclarados en Citadel Gold, oscurecidos en Sky y Comic) hasta 4,5:1 sobre lienzo, fondo, vidrio, hoja y tintes.
- Los `--bc-glow-*` y los lavados se eliminaron en vez de dejarse transparentes: nada los usaba ya.
- Hooks en `useTheme.ts`/`useBrand.ts`, separados del proveedor por la regla de recarga rápida. `BrandContext` permite probar otra marca.
- Las noticias siguen escritas con los nombres de `classic` y `fillBrand` los traduce a la marca activa, para no tocar `news.test.ts`.
- SC-007 reveló desbordes: Hub en pantallas bajas y paneles sin desplazamiento (Tienda, Gamatoto, Ototo). Se corrigieron con CSS: acciones del Hub en fila bajo 430 px de alto, paneles desplazables y botones del dock con ancho según texto.
- El corte diagonal solo se aplica al CTA principal de pantalla.
