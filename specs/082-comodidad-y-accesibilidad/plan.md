# Plan 082 — Comodidad y accesibilidad

Spec: `spec.md`. No toca `src/engine/` ni sube la versión de Dexie.

## Datos

- `MetaSettings` (`src/state/useMetaStore.ts`) gana campos **opcionales**: `textScale?: 1 | 1.15 | 1.3`, `reduceMotion?: boolean`, `haptics?: boolean`, `battleSpeed?: 1 | 2`. La tabla `settings` ya existe y cada jugador tiene su propia base (spec 065), así que son por jugador sin migración. La copia de seguridad (`src/save/backup.ts`) exporta todas las tablas: entran solas. Al leer, `undefined` → valor por defecto (FR-011).
- Valores por defecto en un solo sitio: `src/state/comfortDefaults.ts` (`textScale 1`, `reduceMotion false`, `haptics true`, `battleSpeed 1`).

## 1. Texto (US1 · FR-001, FR-002)

- `src/theme.css`: `--bc-text-2xs` pasa de 10 px a 12 px; todos los `--bc-text-*` se definen como `calc(<px> * var(--ui-text-scale, 1))`.
- `src/theme/applyTheme.ts` (o un `applyComfort.ts` nuevo, llamado desde el mismo sitio): escribe `--ui-text-scale` en `document.documentElement` cuando cambian los ajustes.
- Revisar los `font-size` con px fijos fuera de los tokens (`challenges.css`, `players.css`, `fontSize` en TSX) y pasarlos a tokens.
- Pixi: `src/game/ImpactEffect.tsx` multiplica su `fontSize` por la escala (se lee de un ref, sin re-render).
- Ajustes: grupo de radio «Tamaño del texto» 100/115/130 con vista previa en vivo, igual que el tema.

## 2. Reducir movimiento (US2 · FR-003, FR-004)

- `src/game/motionPreference.ts`: `prefersReducedMotion()` devuelve `systemQuery.matches || userOverride`; nueva `setReducedMotionOverride(value)`. Todos los usos actuales (`BaseTower`, `UnitSprite`, `DeathEchoSprite`, lobby, `RevealOverlay`, `QuickRail`, `LevelSelectScreen`) quedan cubiertos sin tocarlos.
- CSS: los 8 bloques `@media (prefers-reduced-motion: reduce)` se duplican con el selector `:root[data-reduce-motion]`, que pone `applyComfort` cuando el interruptor está activo.
- Revisar `ImpactEffect`, `graphics/hitFlash.ts`, `capsule/timeline.ts` y `eventAnimations.ts`: si no consultan `prefersReducedMotion()`, añadirlo (sin sacudida ni destello; el estado sigue visible).
- Ajustes: interruptor; si el sistema ya lo pide, se muestra activo y bloqueado con la nota «Lo pide tu dispositivo».

## 3. Velocidad recordada (US3 · FR-005)

- `useGameStore`: al empezar la batalla, `speedMultiplier = settings.battleSpeed ?? 1`. `setSpeedMultiplier` también llama a `useMetaStore.updateSettings({ battleSpeed })`.
- Si una regla de etapa fija la velocidad, manda la regla y no se escribe la preferencia.

## 4. Vibración (US4 · FR-006, FR-007)

- Dependencia `@capacitor/haptics` (misma versión mayor que `@capacitor/core`) y `npx cap sync` en la próxima APK (no se compila hasta que el usuario lo pida).
- `src/native/haptics.ts`: `haptics.available()` (plataforma nativa) y `haptics.pulse('deploy' | 'baseHit' | 'victory' | 'defeat')`; en web no hace nada. Limita `baseHit` a una vez cada 500 ms y no vibra en pausa.
- `src/audio/battleSounds.ts` ya calcula `deploy`, `baseHit` (solo base propia para la vibración), `victory` y `defeat` comparando estados: un suscriptor hermano `startBattleHaptics()` reutiliza esa función pura, así que no hay re-render por tick (Constitución § VI).
- Ajustes: interruptor «Vibración», visible solo si `haptics.available()`.

## 5. Avisos breves (US5 · FR-008, FR-009)

- `src/ui/toast/useToastStore.ts` (Zustand): `toast.show({ kind, text, durationMs })`, cola, máximo 2 visibles, 2–4 s.
- `src/ui/toast/ToastHost.tsx` montado una vez en `App.tsx`, con `role="status"` y `aria-live="polite"`; estilos en `toast.css` solo con tokens `--ui-*`; sale encima de la zona segura inferior y, en batalla, por encima de la barra de despliegue.
- Usos: energía insuficiente (al intentar entrar con `getEntryBlock` bloqueado por energía: cuánto falta y en cuánto tiempo), recompensas (`MissionsPanel`, `RewardsTab`, `GamatotoPanel`, `OtotoCorpsPanel`, `CapsuleGrid`/`StoragePanel`, `RankPath`, códigos de regalo), «Guardado» (Aplicar ajustes, copia de seguridad).
- Durante la batalla solo «energía»/denegado; los de recompensa esperan a la pantalla de resultado.

## i18n

Claves nuevas `settings.textSize`, `settings.reduceMotion`, `settings.reduceMotionSystem`, `settings.haptics`, `toast.saved`, `toast.noEnergy`, `toast.reward` en `es`, `en`, `zh`, `fr`.

## Pruebas

- `tests/unit/comfort/textScale.test.ts`: ningún token `--bc-text-*` < 12 px; la escala se aplica a la raíz.
- `tests/unit/comfort/motion.test.ts`: override + media query.
- `tests/unit/comfort/battleSpeed.test.ts`: la velocidad se guarda y se usa al empezar.
- `tests/unit/comfort/haptics.test.ts`: eventos, límite de 500 ms, sin efecto en web y con el interruptor apagado.
- `tests/unit/comfort/toast.test.tsx`: cola, máximo 2, aria-live, se van solos.
- `tests/unit/settings/*`: los nuevos controles y valores por defecto con ajustes antiguos.
- Manual en el navegador: 800×364 y 375×812 a 100 % y 130 %; batalla con movimiento reducido.
- Verificación: `npx tsc -b && npx vitest run && npm run lint`.

## Constitución

- § VI: vibración y escala de Pixi por refs/suscripción, sin re-render por tick.
- Tema: estilos nuevos solo con `--ui-*`.
- Datos: campos opcionales, sin migración nueva.
