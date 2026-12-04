---
name: ui-template-mlbb
description: Design system, Mobile Legends-inspired layout zones, parametrizable ThemePreset tokens, Hero Showcase with upgrade-gated forms and comic gallery, and Cinematic Gacha UI conventions for battle-cats-web. Use when designing, refactoring, or styling screens in src/screens/ or src/theme/.
---

# UI Template MLBB Skill — battle-cats-web

**Referencia visual aprobada (2026-12-02):** `docs/design/mlbb-ui-prototype.html`. Es la fuente de verdad de aspecto y comportamiento; sus números, textos y probabilidades son de muestra (el balance real vive en `src/data/`). Busca en él la pantalla concreta con grep; no lo leas entero. No copies su JS: es un prototipo, se porta a React + PixiJS.

## 1. Reglas base

1. **No Neon Policy.** `021-reskin-cyber-modern` queda obsoleto: sin resplandor neón, sin negro puro, sin `Orbitron`. Fondos atmosféricos, vidrio (oscuro o claro) o papel, bordes limpios y CTA metálico o de tinta.
2. **Parametrizable.** Todo color, radio, borde, tipografía, marco de rareza, nombre del juego y nombre de moneda sale de `--ui-*`, `src/theme/` (`useTheme`, `useBrand`, `presets/`) o `src/theme/brandConfig.ts`. Nada literal en pantallas.
3. **Solo arte y nombres propios.** Mobile Legends inspira la disposición; no se copian sus assets, logos, personajes ni textos. Sin emojis como iconos.
4. **Capa de presentación.** `src/engine/` no se toca. `src/db/` solo admite campos opcionales nuevos, sin romper migraciones.
5. **Motion y accesibilidad.** Respeta `prefers-reduced-motion` mediante `src/game/motionPreference.ts`. Constitución § VI: cero re-renders de React por frame; animación vía `useTick` + refs. Nunca dos tickers Pixi activos (lobby y batalla) a la vez. Texto ≥ 13 px, objetivos táctiles ≥ 44 px, contraste AA, foco visible, Escape cierra las hojas y devuelve el foco.

## 2. Tokens (`--ui-*`)

`bg-canvas`, `surface-glass`, `surface-elevated`, `border-subtle`, `border-accent`, `border-w`, `text-primary`, `text-secondary`, `cta-grad`, `cta-text`, `accent-info|danger|success`, `radius`, `chamfer`, `font-display`, `font-body`, `blur`, `shadow`, `line` (tinta de las ilustraciones).  Valores: `src/theme/presets/` (ajustados para contraste AA; `tests/unit/theme/themes.test.ts` lo exige). Rarezas: `--ui-rarity-*`.

| Preset | Carácter |
|---|---|
| `citadel-gold` (por defecto) | Azul noche, vidrio oscuro, oro biselado, Cinzel |
| `sky-anime` | Cielo claro, vidrio blanco, turquesa, Outfit |
| `comic-battle` | Crema y tinta gruesa, sin blur, sombra dura, Baloo 2 |

Cuerpo siempre Plus Jakarta Sans; números con `tabular-nums`. El tema cambia en vivo en todas las pantallas. Los `--bc-*` de `src/theme.css` son legado: no añadas usos nuevos.

## 3. Gramática de pantallas

- **Portada:** capas parallax, emblema de `brandConfig`, «Entrar», buzón y ajustes.
- **Lobby:** arriba perfil (izq.) y monedas y utilidades (der.); rail izquierdo con tienda, festival, expedición y banner; centro a sangre (diorama o héroe favorito); cajón derecho con formación y combos; abajo dock translúcido y CTA `¡BATALLA!` con flechas de saga.
- **Galería de héroes:** tarjetas 3:4 con marco e icono de rareza, filtros táctiles y pestañas Aliados/Enemigos. Los no obtenidos se ven bloqueados y **no** abren ficha ni estadísticas.
- **Cápsula:** «Ver tasas» muestra los iconos de todos los gatos por rareza, **solo informativo**. Revelado con `¡NUEVO!` o `+1` y salto rápido.
- **Mapa, misiones, preparación, tesoros, almacén:** iconos ilustrados en cada fila, nunca texto suelto.
- **Expedición:** mapa con ruta y grupo que avanza según el tiempo real; estados en curso, lista y elegir ruta.
- **Noticias:** destacada + tarjetas con categoría, marca de no leída, detalle desplegable y CTA.
- **Perfil:** retrato, nombre editable, camino de rango cobrable, estadísticas y equipo destacado.

## 4. Ficha heroica

- Izquierda: unidad animada, poses (Reposo, Ataque, Golpeado, Aparición), fondo y selector de formas. Derecha: pestañas con icono **Estadísticas, Historia, Galería, Extras**.
- **Mejorar es el botón prioritario**: CTA grande siempre visible fuera de las pestañas, con aviso si hay mejora disponible. Abre nivel actual → siguiente con deltas, formas, talentos y subir nivel.
- **Formas Segunda y Verdadera solo se despiertan en Mejora.** Bloqueadas: silueta + candado; tocarlas lleva a Mejora. Los requisitos reales salen de `src/data/` y del flujo de evolución existente, no del prototipo.
- **Historia:** texto por forma con escena; lo no despertado queda oculto.
- **Galería:** varias escenas por personaje, desbloqueadas por nivel (bloqueadas: borrosas + nivel exigido; nuevas: marcadas). Cada escena admite imagen fija, animación o mini cómic de varias viñetas; se amplía y se puede reproducir. Los datos viven en `src/data/unitPresentation.ts` como lista extensible.

## 5. Batalla

- Hoy: 6 cartas en una fila, o 3 × 2 en vertical estrecho. Objetivo del prototipo: barra de **5 columnas × 2 filas (10 gatos)**. El equipo equipable ya admite 10 (`MAX_TEAM_ROSTER_SIZE`), pero en batalla solo se despliegan 6 (`MAX_ACTIVE_TEAM_SIZE`): subirlo a 10 afecta a la jugabilidad y exige su propia spec.
- Mantener pulsado un gato muestra rol, habilidades y rasgos con icono, sin cifras. Todo rasgo, habilidad y rareza tiene icono propio.
- La torreta lanza poderes con icono. Pausa, victoria y derrota son paneles diseñados, no alertas. Los poderes nuevos que cambien el combate requieren spec.

## 6. Responsive

Diseña para teléfono en ambas orientaciones. Cortes del prototipo: vertical ≤ 600/700 px, ficha apilada ≤ 800 px, horizontal bajo `max-height: 560px`. Comprueba 320×568, 360×640, 390×844, 430×932, 568×320, 667×375, 740×360, 844×390, 932×430, 768×1024, 1024×768 y 1280×720 en los 3 presets: sin scroll lateral ni controles fuera o solapados. Respeta `env(safe-area-inset-*)`.

## 7. Conflictos vigentes

- `docs/art/art-bible.md`: sus menciones a neón en la interfaz quedan sin efecto desde `specs/046`; sus reglas del mundo siguen vigentes.
- `046` es el sistema de temas; el reemplazo de héroes pasó a la `050`. Comprueba `specs/` antes de numerar.
- `047` hecha: lobby y portada en `src/screens/lobby/` y `src/game/lobby/`. Todas las pantallas funcionan en vertical y horizontal.
- `048` hecha: galería y ficha en `src/screens/heroes/` y `UnitDetailPanel`; textos y escenas en `src/data/presentation/`; viñetas en `src/game/comic/`. Los diálogos a pantalla completa usan `PanelOverlay full`.
- `049` hecha: Cápsula en `src/screens/capsule/`, mapa en `src/screens/map/`, batalla, pausa y resultado en `src/screens/battle/`. Entrar a una etapa siempre con `enterStage`; `PanelOverlay compact` para diálogos pequeños; `ThemedBackdrop` para fondos sin lienzo.
- `052` hecha: hojas `PanelOverlay wide` + `.sheet` y páginas `PanelOverlay page` + `.page` en `src/screens/shared/sheets.css`; iconos ilustrados en `public/ui/` (`UiIcon`, `AbilityIcon`, `TraitIcon`, `RarityBadge`). Tokens de ilustración `--bc-art-*`, `--bc-tile-*`, `--bc-banner-*`.
- `053` hecha: cajas, casillas (`UnitSlots`), opciones y rejillas de elección en `src/screens/shared/panels.css`; `EventPanel`, `RankPath`, `BattleItemSelector`. El mockup cubre todas las pantallas del juego.
- `054` hecha: todo texto visible pasa por `t()` (interfaz) o `tn()` (nombres del contenido, `src/i18n/content.ts`); nada en español escrito a mano en una pantalla. Toda ventana nueva usa `PanelOverlay` o `useBackHandler` para que Atrás la cierre. Lista que se desplaza: `useScrollCue`.
- Rarezas: la app usa `Megarraro`; el plan dice «Uber Raro». Usa los valores del código; la etiqueta visible sale de `brandConfig`.

## 8. Cierre de cada tarea

`npx tsc -b`, `npx vitest run`, `npm run lint`; `git diff --stat -- src/engine` vacío; cambio de tema en vivo, tamaños de § 6 y movimiento reducido comprobados en el navegador. PixiJS: consulta `.claude/skills/pixijs-*`.
