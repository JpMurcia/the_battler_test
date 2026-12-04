# Feature Specification: Paneles según el mockup y mockup completo

**Feature Branch**: `master`
**Created**: 2026-12-03
**Status**: Implementada (2026-12-03)
**Input**: «compara qué hace falta en el diseño de la aplicación que no tiene y sí hay en los mockups, y en caso contrario ajusta el mockup con las pantallas que no tenga, mejorando el diseño y siguiendo la temática y las buenas prácticas»

Referencia: `docs/design/mlbb-ui-prototype.html`. Solo presentación: motor, datos y persistencia no cambian.

## Comparación

| Estaba en el mockup y no en el juego | Estaba en el juego y no en el mockup |
|---|---|
| Noticias con ilustración y acceso a lo anunciado | Ajustes: tema, sonido e idioma |
| Expedición con mapa, botín previsto y grupo | Equipar: formación, combos, objetos y filtros |
| Perfil con retrato, cifras y camino de rango | Mejorar: unidades y base |
| Preparación con formación y objetos | Taller (Cuerpo Ototo) |
| Hoja de evento o festival | Personalizar escenario |
| Pausa en dos columnas | Confirmación de reiniciar y de abandonar |
| Resultado con gatos, cinta y botín ilustrado | Confirmación de canje de cápsula |

## Requisitos

- **FR-001**: Las siete pantallas de la izquierda siguen el diseño del mockup en el juego.
- **FR-002**: Ajustes, Equipar, Mejorar, Taller y Personalizar escenario del juego usan el mismo lenguaje: hojas, páginas, cajas, casillas y mosaicos ilustrados.
- **FR-003**: Las siete pantallas de la derecha existen en el mockup, son navegables y responden en los tres temas.
- **FR-004**: Toda mejora muestra efecto actual y siguiente, precio y, si falta saldo, cuánto falta (mockup) o el botón desactivado (juego).
- **FR-005**: Reiniciar, abandonar y canjear piden confirmación y la opción destacada es la segura. Cancelar vuelve a la hoja de la que se vino.
- **FR-006**: 12 tamaños × 3 temas, texto ≥ 13 px, controles ≥ 44 px, contraste AA, teclado y 4 idiomas en los textos nuevos.

## Diferencias aceptadas

- El juego no guarda nombre de jugador, estrellas de etapa, victorias ni disparos; el perfil usa cifras que sí existen.
- El poder de la torreta, la aceleración por moneda y los premios por tramos del festival del mockup serían reglas nuevas.

## Dónde está cada cosa

| Pieza | Archivo |
|---|---|
| Cajas, casillas, opciones, rejillas y estilos de estas pantallas | `src/screens/shared/panels.css` |
| Hojas y páginas (de la 052) | `src/screens/shared/sheets.css`, `PanelOverlay` |
| Eventos | `src/screens/EventPanel.tsx` (panel `Event` en `types/screen.ts`) |
| Casillas de personaje, camino de rango, objetos, aspecto de los objetos | `shared/UnitSlots`, `RankPath`, `BattleItemSelector`, `itemLook` |
| Tokens nuevos: `--bc-art-gold`, `--bc-profile`, `--bc-result-*` | `src/theme.css` |
| Iconos y mapa de la expedición | `public/ui/` |
| Pantallas nuevas del mockup: vistas `team` y `upg`; hojas `set`, `lob`, `work`, `cre`, `cab`, `cst` | `docs/design/mlbb-ui-prototype.html` |

## Verificación (2026-12-03)

- `npx tsc -b`, 73 archivos y 1544 pruebas, lint sin errores, `src/engine` sin cambios.
- Juego: 12 tamaños × 3 temas sin desbordes, recortes, solapes, texto < 13 px ni controles < 44 px, incluidas las pantallas de la 052. Con movimiento reducido, a 390×844 y 1280×720 en Sky Anime.
- Contraste medido a 1280×720 en los 3 temas sobre los colores calculados. Solo quedan avisos en el nombre de las tarjetas de personaje: es texto claro sobre un degradado transparente → oscuro, que la medida no interpreta y se revisó a la vista.
- Mockup: pantallas nuevas y lobby en 6 tamaños × 3 temas, y recorrido de canje, taller, equipo y mejora.
- Sin probar en un celular real.
