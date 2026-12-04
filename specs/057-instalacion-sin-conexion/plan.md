# Implementation Plan: Instalación en el celular y modo sin conexión

**Branch**: `master` | **Date**: 2026-12-04 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/057-instalacion-sin-conexion/spec.md`

## Summary

El juego pasa a ser una app instalable que se juega sin red.

- **Letras**: las cuatro familias viajan con el build (Fontsource).
- **Copia sin red**: Workbox, vía `vite-plugin-pwa`, guarda una copia completa de cada versión. Una versión nueva espera a que el jugador acepte un aviso, que nunca sale en batalla.
- **Instalación**: un manifiesto con icono original permite instalar el juego. Ajustes ofrece instalarlo o explica los pasos en iPhone.
- **Partida**: el juego pide una vez al navegador que no la borre.
- **Red de casa**: `npm run movil` sirve el build con HTTPS, con un certificado firmado por una autoridad local que cada teléfono instala una vez.

El motor, Dexie y las reglas no cambian. Las decisiones y lo descartado están en [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript 6 (app), TypeScript en Node 24 sin compilar (scripts)

**Primary Dependencies**:
- Ya están: Vite 8, React 19, PixiJS v8, Zustand 5 y Playwright (devDependency).
- Nuevas:
  - `vite-plugin-pwa` y `workbox-window` (devDependencies);
  - `@fontsource-variable/{baloo-2,cinzel,outfit,plus-jakarta-sans}` (dependencies).

**Storage**: Dexie sin cambios. Caché del service worker (Workbox) para los archivos del build. Una marca en `localStorage` para no repetir la petición de almacenamiento persistente.

**Testing**: Vitest con jsdom para la lógica pura. Script de Playwright sin red. Teléfonos reales a mano.

**Target Platform**:
- Chrome en Android, Safari en iOS 16.4 o posterior, y Chrome o Edge en el escritorio.
- Servidor: el PC con Windows de la red de casa.

**Project Type**: aplicación web de una sola página, solo frontend.

**Performance Goals**: abrir sin red hasta el lobby en menos de 3 s en gama media (SC-001). La batalla mantiene su fluidez.

**Constraints**:
- Ninguna petición a otros dominios (SC-003).
- Precacheo de 15 MB como máximo (SC-007).
- HTTPS obligatorio fuera de `localhost`.
- Nada se guarda sin red en `npm run dev`.

**Scale/Scope**: un jugador por dispositivo, unos 4 teléfonos de la casa, una versión servida a la vez.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Cómo se cumple | Estado |
|---|---|---|
| I. Combate por despliegue | No se toca. | ✅ |
| II. Progresión por niveles | No se toca. | ✅ |
| III. Identidad visual animada | El icono nuevo es arte propio con el kit de los gatos y pasa por una hoja aprobada. | ✅ |
| IV. Balance por datos | No se toca. | ✅ |
| V. Local-first, sin backend | El PC solo sirve archivos estáticos, como `vite preview` hoy. No hay API, cuenta ni servidor propio. La partida sigue en Dexie, y el juego funciona sin ese servidor una vez guardado. | ✅ |
| VI. Motor y UI separados | `src/engine/` intacto. El aviso y la sección de instalación leen `usePwaStore` por eventos discretos, nunca por tick. | ✅ |
| VII. Simplicidad | Una dependencia probada (Workbox) en lugar de un service worker propio. Sin imágenes de arranque por modelo de iPhone ni notificaciones. Los scripts reutilizan OpenSSL de Git y el Playwright que ya está. | ✅ |
| CLAUDE.md: tokens `--ui-*` | `UpdateNotice` e `InstallSection` solo usan `--ui-*`. | ✅ |
| CLAUDE.md: Dexie | Sin versiones ni migraciones nuevas. | ✅ |

**Re-check post-diseño**: sin cambios. No hay violaciones, así que la tabla de complejidad queda vacía.

## Project Structure

### Documentation (this feature)

```text
specs/057-instalacion-sin-conexion/
├── spec.md
├── plan.md              # este archivo
├── research.md          # decisiones R1–R9
├── data-model.md        # estado de instalación, versión y certificados
├── quickstart.md        # cómo comprobarlo de punta a punta
├── contracts/
│   ├── ui.md            # sección de Ajustes, aviso de versión y textos
│   ├── manifest.md      # campos del manifiesto e iconos
│   └── movil-command.md # comportamiento de `npm run movil`
├── checklists/requirements.md
└── tasks.md             # lo crea /speckit-tasks
```

### Source Code (repository root)

```text
index.html                         # sin Google Fonts; metas de instalación, iconos y fondo inmediato
vite.config.ts                     # VitePWA, preview.https con BC_HTTPS_DIR y ruta del certificado de casa
package.json                       # scripts "movil", "icons" y "verify:offline"; dependencias nuevas
.claude/launch.json                # "battle-cats-web-movil" pasa a `npm run movil`

src/
├── main.tsx                       # importa fonts.ts y registerPwa() antes de montar React
├── fonts.ts                       # NUEVO: subconjuntos latin y latin-ext de las 4 familias
├── vite-env.d.ts                  # tipos de virtual:pwa-register
├── App.tsx                        # monta <UpdateNotice screen={screen} />
├── pwa/                           # NUEVO
│   ├── manifest.ts                # datos del manifiesto (los usa vite.config y las pruebas)
│   ├── pwaStore.ts                # usePwaStore: installPrompt, installed, updateReady, updateDismissed, applyUpdate
│   ├── registerPwa.ts             # registerSW, beforeinstallprompt, appinstalled, update al volver
│   ├── installOffer.ts            # getInstallOffer(): 'prompt' | 'ios-steps' | 'none'
│   ├── updateNoticeRule.ts        # shouldShowUpdateNotice(screen, state)
│   ├── persistStorage.ts          # requestPersistenceOnce()
│   ├── appIcon.ts                 # arte SVG del icono (normal y maskable)
│   ├── UpdateNotice.tsx           # aviso «Nueva versión lista» + «Actualizar»
│   ├── InstallSection.tsx         # fieldset de Ajustes
│   └── pwa.css                    # solo tokens --ui-*
├── screens/SettingsScreen.tsx     # añade <InstallSection />
├── screens/ResultScreen.tsx       # requestPersistenceOnce() al montar
├── theme/presets/*.ts             # familias «… Variable» primero
└── i18n/translations.ts           # claves pwa.* en es, en, zh y fr

public/
├── favicon.svg                    # NUEVO
└── icons/                         # NUEVO, PNG generados tras aprobar la hoja

scripts/
├── build-icons.ts                 # NUEVO: rasteriza appIcon con Playwright
├── movil.ts                       # NUEVO: certificados, build y preview HTTPS en la red de casa
├── https/certPlan.ts              # NUEVO: planCertificates() y helpers de OpenSSL
└── verify-offline.ts              # NUEVO: prueba sin red con Playwright y tamaño del precacheo

docs/
├── design/app-icon-sheet.html     # NUEVO: hoja para aprobar el icono
└── movil-https.md                 # NUEVO: preparar un teléfono (Android e iPhone)

tests/unit/pwa/
├── installOffer.test.ts
├── updateNoticeRule.test.ts
├── persistStorage.test.ts
├── manifest.test.ts               # manifiesto e index.html sin URLs externas
└── certPlan.test.ts
```

**Structure Decision**: todo lo de la app instalable vive junto en `src/pwa/`. Lo que corre en el PC (certificados, iconos, verificación) va en `scripts/` y no entra en el bundle.

## Fases de implementación

1. **Letras locales** (US1, FR-002):
   - Fontsource, `src/fonts.ts`, quitar Google Fonts de `index.html` y renombrar las familias en los 3 temas.
   - Comprobar en el navegador que títulos y cuerpo no cambian.
2. **Copia sin red** (US1, FR-001, FR-008, FR-011):
   - VitePWA en `generateSW` y `prompt`, `registerPwa()` y `usePwaStore`.
   - Correr `verify-offline` en `localhost`.
3. **Aviso de versión** (US3, FR-007): `shouldShowUpdateNotice`, `UpdateNotice` y los textos en los 4 idiomas.
4. **Pedir persistencia** (US4, FR-009): `requestPersistenceOnce` en `ResultScreen` y en `appinstalled`.
5. **Hoja del icono** (FR-005, **gate**): `appIcon.ts` y `docs/design/app-icon-sheet.html`. **Esperar la aprobación del usuario.**
6. **Iconos y manifiesto** (US2, FR-003–FR-005): `build-icons`, `public/icons`, `src/pwa/manifest.ts` y las metas de `index.html`.
7. **Instalar desde Ajustes** (US2, FR-006, FR-010): `getInstallOffer`, `InstallSection` y los textos.
8. **HTTPS en la red de casa** (FR-013–FR-015):
   - `planCertificates`, `scripts/movil.ts`, `preview.https` y la ruta del certificado;
   - `docs/movil-https.md` y `launch.json`.
9. **Cierre**:
   - Verificación completa: `npx tsc -b && npx vitest run && npm run lint`, `verify-offline` y comprobación en el navegador.
   - README, `art-bible` (icono) y Verificación en la spec.

## Riesgos

- **Fontsource sin CSS por subconjunto en las variables.** Se importa el CSS completo y se filtra el precacheo (R1).
- **Firewall de Windows** bloquea el puerto 4173 en HTTPS. Es el mismo puerto que hoy funciona en HTTP, así que no debería pasar. Si pasa, `docs/movil-https.md` explica cómo permitir Node en redes privadas.
- **IP de la red de casa sin reservar.** `movil.ts` avisa cuando cambia. La partida en el teléfono queda ligada a la dirección (FR-014).
- **Safari y certificados de usuario.** Si un iPhone no da confianza total, el service worker no se registra. La guía insiste en el paso de «Confiar en certificados».

## Complexity Tracking

Sin violaciones de la constitución.
