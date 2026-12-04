# Plan: Sonido — música y efectos

**Spec**: [spec.md](spec.md) · **Fecha**: 2026-12-04

## Decisión de origen

Todo el sonido se sintetiza en el navegador (Web Audio API: osciladores, ruido y envolventes). No hay archivos de audio, ni peticiones de red, ni dependencias nuevas. Aprobado por el usuario el 2026-12-04 («Sí, sintetizados»).

## Arquitectura

Un módulo nuevo, `src/audio/`, sin React ni Pixi, igual que `src/engine/`:

| Archivo | Qué hace |
|---|---|
| `audioEngine.ts` | Crea el `AudioContext` de forma diferida y lo desbloquea con el primer toque o tecla. Cadena de ganancias: `sfx` y `music → duck` hacia `master`. Aplica los volúmenes, el tope de 8 voces y la separación mínima por efecto, suspende con `visibilitychange` y funciona sin `AudioContext`, en silencio. El contexto se puede inyectar en las pruebas. |
| `sfx.ts` | Catálogo de efectos como datos: capas de tono o ruido con frecuencia inicial y final, duración, ganancia y retardo. |
| `music.ts` | Dos pistas en bucle (lobby y batalla) como patrones de 16 pasos: bajo, melodía y percusión. Melodías compuestas para el proyecto. |
| `sequencer.ts` | Programa las notas con antelación (`setInterval` de 25 ms y ventana de 120 ms). Hace el fundido entre pistas y deja de programar cuando no hay pista. |
| `battleSounds.ts` | `battleSoundEvents(prev, next)` es una función pura que compara dos estados de `useGameStore` y devuelve los efectos que tocan. `startBattleSounds()` se suscribe al store fuera de React. |
| `useAudioSync.ts` | Hook de `App`: pasa los volúmenes guardados al motor, elige la pista según la pantalla y registra el sonido de toque delegado. |

### Detección de eventos de batalla (sin tocar `src/engine/`)

`useGameStore.subscribe((next, prev) => …)` compara los estados por `instanceId`:

- Unidad nueva del jugador → `deploy`.
- Unidad cuya `hp` baja → `hit` (uno por tick como mucho).
- Unidad que desaparece o pasa a `Dead` → `allyDown` / `enemyDown`.
- Vida de una base que baja → `baseHit`.
- `specialCannon.rechargeRemaining` llega a 0 → `cannonReady`; sube desde 0 → `cannonFire`.
- `status` pasa a `Victory` / `Defeat` → `victory` / `defeat`.
- `energy.regenPerSecond` sube → `upgrade`.
- `paused` → duck de la música y corte de efectos.

La suscripción no llama a `setState` de React: se cumple la Constitución § VI. El coste es O(unidades) por tick, con unidades del orden de decenas.

### Interfaz

- **Toque delegado:** un listener de `click` en `document` busca el `button` o `[data-sfx]` más cercano. `data-sfx="claim|buy|upgrade|none"` cambia el sonido; sin atributo suena `tap`. Los botones de despliegue llevan `data-sfx="none"` porque su sonido sale del store.
- **Despliegue rechazado:** `DeployBar` toca `denied` cuando el toque no puede desplegar.
- **Ventanas:** `PanelOverlay` toca `open` al montarse y `close` al desmontarse.
- **Cápsula:** `RevealOverlay` toca `capsuleOpen` al empezar y `reveal1…4`, según la rareza más alta, al mostrar las cartas.

### Música por pantalla

`Title`, `MainMenu` y `LevelSelect` usan `lobby`; `Battle` usa `battle`; `Result` usa `lobby` con 1,2 s de retraso, tras la fanfarria. En la pantalla de error no suena música.

### Ajustes

`SettingsScreen` llama a `previewVolumes(draft)` al mover un control y a `previewVolumes(null)` al desmontarse, igual que el tema. El control de efectos toca `tap` como muestra. `PausePanel` ya guarda al momento, y el motor lo recoge por la suscripción a `settings`.

## Pruebas

- `battleSounds.test.ts`: cada evento de la tabla y la ausencia de sonido en ticks sin cambios.
- `audioEngine.test.ts` con un `AudioContext` falso: volúmenes en las ganancias, nada antes del desbloqueo, tope de 8 voces, separación por efecto, sin errores si no hay `AudioContext`, y duck al pausar.
- `sfx`/`music`: cada `SfxId` tiene definición de menos de 2,5 s, y los patrones tienen la longitud declarada.
- Las pruebas de pantallas existentes siguen en verde: jsdom no tiene `AudioContext` y el motor queda en silencio.

## Página de muestra

`docs/design/sound-preview.html` importa `src/audio/` y se sirve con `npm run dev` en `/docs/design/sound-preview.html`. Tiene un botón por efecto, las dos pistas y los dos volúmenes, para escucharlos antes de conectarlos.

## Constitución

Sin excepciones: no cambian el motor (§ VI) ni el guardado (§ V), y no se añaden dependencias (§ VII).
