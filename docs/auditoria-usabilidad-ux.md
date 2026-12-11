# Auditoría de usabilidad y UX — 2026-12-10

**Método**: revisión del código de `src/` (pantallas, tema, ajustes, tutorial, batalla), sin pruebas con jugadores ni en el teléfono. Se contrasta con:

- **Heurísticas de Nielsen** (10 principios de usabilidad).
- **Game Accessibility Guidelines** y **Xbox Accessibility Guidelines** (texto, color, movimiento, controles).
- **Apple HIG / Material Design** (objetivos táctiles de 44 pt / 48 dp, tamaño mínimo de texto).
- **Juegos de referencia**: The Battle Cats, Clash Royale, Kingdom Rush, Plants vs. Zombies 2, Arknights, AFK Arena y Mobile Legends.

Leyenda: ✅ cumple · 🟡 parcial · ❌ falta.

## 1. Qué ya está cubierto

| Criterio | Estado | Evidencia |
|---|---|---|
| Visibilidad del estado (energía, temporizador, monedas) | ✅ | `screens/lobby/TopBar.tsx` (energía + temporizador de regeneración) |
| Volver atrás coherente (botón Atrás de Android) | ✅ | `navigation/backStack.ts`, spec 054 |
| Prevenir errores en acciones que se pierden | ✅ | Confirmación al canjear cápsulas nuevas (`capsule/CapsuleGrid.tsx`) |
| Salida rápida tras la batalla (repetir / siguiente etapa) | ✅ | `ResultScreen.tsx` (repetir, reintentar, siguiente) |
| Pausa y velocidad x1/x2 | ✅ | `battle/PausePanel.tsx`, `battle/HudReadouts.tsx` |
| Ayuda y aprendizaje (primeros pasos, consejos en batalla, reinicio de guía) | ✅ | `tutorial/`, `SettingsScreen.tsx` |
| Información de unidad con pulsación larga | ✅ | `battle/UnitInfo.tsx`, spec 076 |
| Idiomas (4) | ✅ | `i18n/`, spec 054 |
| Sonido con volúmenes por canal y vista previa | ✅ | `SettingsScreen.tsx`, spec 055 |
| Contraste comprobado con tests (WCAG) | ✅ | `theme/contrast.ts` |
| Objetivos táctiles ≥ 44 px en botones principales | ✅ | `lobby.css`, `battle.css` (44–56 px) |
| Movimiento reducido según el sistema operativo | 🟡 | `game/motionPreference.ts`; no hay interruptor dentro del juego |
| Lectores de pantalla / etiquetas ARIA | 🟡 | ~84 archivos con `aria-*`; el lienzo Pixi no se describe |
| Zonas seguras del móvil (notch) | ✅ | `safe-area-inset` en 9 archivos |
| Copia de seguridad y sin conexión | ✅ | specs 057–058 |

## 2. Huecos frente a las guías

| # | Hueco | Guía que lo pide | Impacto |
|---|---|---|---|
| A1 | **Texto de 10 px** (`--bc-text-2xs`, 5 usos) y 12 px frecuente | Apple HIG (mín. 11 pt), Xbox (texto escalable) | Alto en teléfono |
| A2 | **Sin opción de tamaño de texto** | Game Accessibility Guidelines (básico) | Medio |
| A3 | **Sin modo para daltonismo**: rasgos, rareza y barras dependen del color | GAG “no transmitir información solo con color” | Medio |
| A4 | **Movimiento reducido solo por el sistema**; no hay interruptor ni opción para quitar sacudidas/destellos | Xbox 117, GAG | Medio |
| A5 | **Sin vibración** (Capacitor Haptics) al desplegar, recibir golpe en la base o ganar | Práctica habitual en móvil | Bajo–medio, mucho efecto por poco coste |
| A6 | **Sin avisos breves (toast)** para “guardado”, “energía insuficiente”, “recompensa recibida” | Nielsen 1 (visibilidad del estado) | Medio |
| A7 | **Confirmación de gasto en gacha/tienda** solo en canje de cápsulas | Nielsen 5 (prevención de errores) | Medio |
| A8 | El lienzo de batalla no tiene descripción para lector de pantalla | WCAG 1.1 | Bajo (juego en tiempo real) |

## 3. Comparación con juegos de referencia

| Función | Referentes que la tienen | ¿Nosotros? | Propuesta |
|---|---|---|---|
| **Barrido / saltar etapa ya ganada con 3 estrellas** | AFK Arena, Arknights, Battle Cats (Treasure Radar parcial) | ❌ | Botón “Barrer x1 / x5” en etapas con 3★, gasta energía y da recompensas sin jugar |
| **Autobatalla o repetir despliegue** | Arknights (repetir operación), AFK Arena, MLBB | ❌ | Grabar la secuencia de despliegue de una victoria y repetirla (encaja con el motor determinista) |
| **Velocidad x3 o recordada** | Kingdom Rush (x2 recordado), AFK (x3) | 🟡 x1/x2, se reinicia | Recordar la velocidad elegida entre batallas |
| **Avisos de energía llena / evento** | Battle Cats, Clash Royale (notificaciones locales) | ❌ | Notificaciones locales en la APK (Capacitor Local Notifications), apagables |
| **Puntos rojos (pendientes)** coherentes en todo el lobby | MLBB, Clash Royale | 🟡 hay badges sueltos | Una regla única: punto rojo = algo para reclamar, y desaparece al entrar |
| **Vista previa del rival antes de jugar** | Kingdom Rush (enciclopedia), PvZ2 (muestra zombis) | 🟡 revisar `StageDetail` | Mostrar iconos de enemigos y rasgos en el detalle de etapa, con “fuerte contra” sugerido |
| **Formación recomendada / “usar la última”** | Arknights, AFK | 🟡 | Botón “equipo sugerido” según rasgos del rival |
| **Comparar antes de mejorar** (antes → después) | Clash Royale, AFK | revisar `heroes/UpgradeView.tsx` | Mostrar valores actuales y nuevos lado a lado |
| **Repetir la última recompensa / historial de gacha** | Genshin, Arknights | ❌ | Historial de tiradas para transparencia |
| **Diseño para zurdos** (barra invertible) | Clash Royale (no), muchos MOBA sí | ❌ | Opción para reflejar la barra de despliegue |

## 4. Mejoras priorizadas

**Rápidas (poco trabajo, mucho efecto)** — hechas en la spec 082 (2026-12-11)
1. Subir el texto mínimo a 12 px y añadir escala de texto (100 % / 115 % / 130 %) en Ajustes (A1, A2).
2. Interruptor “Reducir movimiento y destellos” en Ajustes, que se sume al del sistema (A4).
3. Recordar la velocidad x1/x2 entre batallas.
4. Vibración ligera en la APK, apagable (A5).
5. Sistema de toasts único con tokens `--ui-*` (A6).

**Medianas**
6. Barrido de etapas con 3★.
7. Confirmación de gasto en gacha y tienda (A7).
8. Iconos además del color para rasgos y rareza, y paleta segura para daltonismo (A3).
9. Notificaciones locales de energía llena y eventos.

**Grandes (cada una con su spec)**
10. Repetir despliegue / autobatalla con la secuencia grabada.
11. Equipo sugerido según el rival.

## 5. Lo que esta auditoría no comprobó

- No se probó en el teléfono ni con jugadores reales: falta una prueba de 5 usuarios con tareas (primera batalla, mejorar un gato, tirar en gacha, encontrar un evento) cronometradas.
- No se midió el tiempo de carga real en la APK ni la memoria.
- Los puntos marcados “revisar” necesitan abrir la pantalla en el navegador antes de decidir.
