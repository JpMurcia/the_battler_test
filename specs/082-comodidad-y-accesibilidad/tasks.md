# Tareas 082 — Comodidad y accesibilidad

## Fase 1 · Base común
- [x] T001 Campos opcionales en `MetaSettings` y `src/comfort/comfort.ts`; prueba de ajustes antiguos sin ellos
- [x] T002 `applyComfort` escribe `--bc-text-scale` y `data-reduce-motion` en la raíz al cargar y al cambiar ajustes
- [x] T003 Claves i18n nuevas en los 4 idiomas

## Fase 2 · US1 Texto (P1)
- [x] T004 [US1] `--bc-text-2xs` a 12 px y todos los `--bc-text-*` con `calc(... * var(--bc-text-scale))`
- [x] T005 [US1] Buscar `font-size` fijos: todo el CSS ya usaba tokens; los `fontSize` de TSX son textos de dibujos SVG que escalan con su dibujo
- [x] T006 [US1] Escala en el texto Pixi de `ImpactEffect.tsx` por ref
- [x] T007 [US1] Selector 100/115/130 en Ajustes con vista previa
- [x] T008 [US1] Pruebas en `tests/unit/comfort/comfort.test.ts`

## Fase 3 · US2 Movimiento (P2)
- [x] T009 [US2] `setReducedMotionOverride` en `motionPreference.ts` + prueba
- [x] T010 [US2] Duplicar los bloques `@media (prefers-reduced-motion)` con `:root[data-reduce-motion]`
- [x] T011 [US2] Revisar `ImpactEffect`, `hitFlash`, `capsule/timeline`, `eventAnimations`
- [x] T012 [US2] Interruptor en Ajustes con estado «lo pide tu dispositivo»

## Fase 4 · US3 Velocidad (P2)
- [x] T013 [US3] Guardar `battleSpeed` al cambiarla y usarla al empezar la batalla (la regla de etapa manda) + prueba

## Fase 5 · US4 Vibración (P3)
- [x] T014 [US4] Instalar `@capacitor/haptics` y `src/native/haptics.ts` (sin efecto en web)
- [x] T015 [US4] `startBattleHaptics()` sobre `battleSoundEvents`: despliegue, base propia (≤1 cada 500 ms), victoria, derrota
- [x] T016 [US4] Interruptor en Ajustes solo si hay vibración + prueba `haptics.test.ts`

## Fase 6 · US5 Avisos (P3)
- [x] T017 [US5] `useToastStore` (`src/ui/toast/toast.ts`) + `ToastHost` en `App.tsx` con tokens `--ui-*` y `aria-live` + prueba
- [x] T018 [US5] Aviso de energía insuficiente al intentar entrar en una etapa
- [x] T019 [US5] Avisos de recompensa en misiones, premio diario, logros, Gamatoto, Ototo y rango (cápsulas y códigos ya muestran lo recibido en su panel)
- [x] T020 [US5] Aviso «Guardado» en Aplicar ajustes (la copia de seguridad ya tenía su propio aviso en la sección; no se duplica para no anunciarlo dos veces)

## Fase 7 · Cierre
- [x] T021 `npx tsc -b && npx vitest run && npm run lint`
- [x] T022 Revisión en el navegador: 800×364 y 375×812 a 130 % (ajustes, lobby, mapa, batalla), aviso de energía, x2 guardado. Vibración pendiente de probar en el teléfono con la próxima APK
- [x] T023 Actualizar `README.md` (estado de specs) y la auditoría

## Notas
- Los avisos van arriba, bajo la barra superior: abajo tapaban «¡Atacar!».
- Los botones de jugar sin energía ya no están desactivados del todo (`aria-disabled`): al tocarlos explican cuánto falta.
- La escala de texto es `--bc-text-scale` (no `--ui-*`): es un ajuste del jugador, no un color del tema.
