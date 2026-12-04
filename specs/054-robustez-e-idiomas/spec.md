# Feature Specification: Robustez, botón Atrás e idiomas completos

**Feature Branch**: `master`
**Created**: 2026-12-03
**Status**: Implementada (2026-12-04)
**Input**: auditoría del 2026-12-03, puntos 2, 3, 4, 6 y 7: «Sí, empieza»

El motor, las reglas y el esquema de Dexie no cambian.

## Problemas de partida

1. Si el navegador no deja abrir el guardado, el juego queda en «Cargando…» para siempre. Un fallo de render deja la pantalla en blanco.
2. El botón Atrás del celular cierra el juego en vez de cerrar la ventana abierta o volver a la pantalla anterior.
3. En inglés, chino y francés quedan en español nombres de gatos, enemigos, etapas, objetos, misiones, rarezas, mejoras, combos, noticias y botones como «Reclamar» o «Equipar». La página siempre declara `lang="es"`.
4. Lobby a 844×390: la barra inferior corta «Almacén» y la columna izquierda oculta un acceso sin indicar que hay más.
5. Detalle de etapa a 844×390: la lista de enemigos queda tapada por «¡Atacar!».

## Requisitos

- **FR-001**: Si la carga falla, se ve un mensaje claro en el idioma del navegador con «Reintentar». Un error de render muestra una pantalla de recuperación con «Volver al inicio», no una página en blanco.
- **FR-002**: Atrás cierra la ventana superior. Sin ventanas, en Mapa vuelve al lobby, en Batalla abre la pausa y en Resultado vuelve al mapa. En el lobby o la portada sin nada abierto, el navegador hace lo de siempre.
- **FR-003**: Todo texto de interfaz y los nombres y descripciones cortas del contenido se muestran en los cuatro idiomas. Los relatos largos de la galería siguen en español (fuera de alcance).
- **FR-004**: `<html lang>` sigue al idioma elegido.
- **FR-005**: Lobby y detalle de etapa no esconden accesos ni contenido en ningún tamaño probado. Lo que no cabe se desplaza y se nota que hay más.
- **FR-006**: 12 tamaños × 3 temas sin desbordes, texto ≥ 13 px, controles ≥ 44 px. Pruebas, tipos y lint en verde.

## Fuera de alcance

- Relatos y cómics de la galería, que siguen solo en español.
- Sonido, torres de batalla, instalación en el celular y cambio de nombres de marca.

## Dónde está cada cosa

| Pieza | Archivo |
|---|---|
| Aviso de carga, fallo de carga y recuperación de errores | `src/AppStatus.tsx`, `src/App.tsx` |
| Botón Atrás: pila de manejadores y entrada extra en el historial | `src/navigation/backStack.ts` (`useBackHandler`) |
| Nombres y descripciones del contenido en 4 idiomas | `src/i18n/content.ts` (`tn`, `localizeContent`) |
| Textos de interfaz nuevos | `src/i18n/translations.ts` |
| Nombres de marca y rarezas traducidos | `src/theme/brandConfig.ts` |
| Habilidades en 4 idiomas | `src/screens/shared/abilityLabels.ts` |
| Aviso de «hay más» en listas que se desplazan | `src/screens/shared/useScrollCue.ts`, `scroll-cue.css` |

## Verificación

- 75 archivos y 1553 pruebas en verde; tipos y lint sin errores; `src/engine` sin cambios.
- Navegador: 12 tamaños × 3 temas sin desbordes ni errores de consola.
- Recorrido en chino: solo quedan en alfabeto latino nombres propios (Gamatoto, Cat Combos, UBERFEST, EPICFEST, nombres de los temas) y las duraciones «h»/«min».
- Atrás probado de punta a punta: Equipar → Preparación → lobby, detalle → mapa, batalla → pausa → reanudar, resultado → mapa → lobby → sale.
- Sin comprobar en un celular real.
