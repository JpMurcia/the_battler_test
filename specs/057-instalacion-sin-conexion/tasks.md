# Tasks: Instalación en el celular y modo sin conexión

**Input**: documentos de diseño en `specs/057-instalacion-sin-conexion/`: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/) y [quickstart.md](quickstart.md).

**Pruebas**: se incluyen. La Constitución (Restricciones Técnicas) pide Vitest para la lógica, y el plan fija las pruebas de R9.

**Formato**: `- [ ] T### [P] [US#] Descripción con ruta`. `[P]` significa que se puede hacer en paralelo: otro archivo y sin depender de una tarea pendiente.

## Phase 1: Setup

- [x] T001 Instalar dependencias:
  - en `dependencies`: `@fontsource-variable/baloo-2`, `@fontsource-variable/cinzel`, `@fontsource-variable/outfit` y `@fontsource-variable/plus-jakarta-sans`;
  - en `devDependencies`: `vite-plugin-pwa` y `workbox-window`;
  - en `package.json` y `package-lock.json` (`npm install`).
- [x] T002 [P] Añadir `/// <reference types="vite-plugin-pwa/client" />` y el tipo `BeforeInstallPromptEvent` en `src/vite-env.d.ts`.
- [x] T003 [P] Añadir scripts en `package.json`:
  - `"movil": "node scripts/movil.ts"`;
  - `"icons": "node scripts/build-icons.ts"`;
  - `"verify:offline": "node scripts/verify-offline.ts"`.

## Phase 2: Foundational (bloquea todas las historias)

- [x] T004 Crear `usePwaStore` (Zustand) en `src/pwa/pwaStore.ts`:
  - estado `installPrompt`, `installed`, `updateReady`, `updateDismissed` y `applyUpdate`, según [data-model.md](data-model.md) § PwaState;
  - acciones `setInstallPrompt`, `markInstalled`, `markUpdateReady(apply)` y `dismissUpdate`.
- [x] T005 Crear `registerPwa()` en `src/pwa/registerPwa.ts`:
  - **Fuera de producción**: no hace nada (`import.meta.env.PROD` falso).
  - **Instalación**: escucha `beforeinstallprompt` (con `preventDefault` y guarda el evento) y `appinstalled`, y detecta si ya está instalado con `matchMedia('(display-mode: standalone)')`, `matchMedia('(display-mode: fullscreen)')` y `navigator.standalone`.
  - **Versiones**: llama a `registerSW({ immediate: true, onNeedRefresh })` de `virtual:pwa-register` y llama a `registration.update()` en `visibilitychange`, con un mínimo de 30 minutos entre llamadas.
- [x] T006 Llamar a `registerPwa()` en `src/main.tsx` antes de `createRoot(...).render`.

**Checkpoint**: el store y el registro existen; sin service worker todavía no hace nada visible.

## Phase 3: User Story 1 — Jugar sin conexión (P1) 🎯 MVP

**Goal**: tras una visita con red, el juego abre y se juega entero sin conexión, con sus letras.

**Independent Test**: `npm run verify:offline` en verde, y el paso 2 de [quickstart.md](quickstart.md) (DevTools en «Offline», recargar y jugar una etapa).

### Tests for User Story 1

- [x] T007 [P] [US1] Prueba de que `index.html` no tiene URLs `http://` ni `https://` en `href` ni `src`, en `tests/unit/pwa/manifest.test.ts`.

### Implementation for User Story 1

- [x] T008 [P] [US1] Crear `src/fonts.ts`:
  - importa los subconjuntos `latin` y `latin-ext` de las 4 familias variables;
  - si el paquete no trae CSS por subconjunto, importa `wght.css` y anota el filtro de T012 (research R1).
  - Importarlo primero en `src/main.tsx`.
- [x] T009 [US1] Quitar los `<link>` de preconnect y de Google Fonts de `index.html` y añadir `<style>html{background:#14233f}</style>`.
- [x] T010 [P] [US1] Poner primero la familia `… Variable` en `fontDisplay` y `fontBody` de `src/theme/presets/citadelGold.ts`, `src/theme/presets/comicBattle.ts` y `src/theme/presets/skyAnime.ts`, y conservar el nombre antiguo como reserva.
- [x] T011 [P] [US1] Revisar `src/theme.css`, `src/index.css` y los `*.css` de `src/screens/` que nombran «Cinzel», «Baloo 2», «Outfit» o «Plus Jakarta Sans», y anteponer la familia `… Variable` en cada uno.
- [x] T012 [US1] Configurar `VitePWA` en `vite.config.ts` con los ajustes de research R2:
  - `strategies: 'generateSW'`, `registerType: 'prompt'`, `injectRegister: false` y `devOptions.enabled: false`;
  - en `workbox`: `globPatterns` (js, css, html, svg, png, ico, woff2, webmanifest), `globIgnores` de subconjuntos no latinos si T008 lo necesitó, `cleanupOutdatedCaches: true`, `navigateFallback: 'index.html'` y `maximumFileSizeToCacheInBytes: 5 * 1024 * 1024`;
  - `manifest: false` provisional hasta T021.
- [x] T013 [US1] Crear `scripts/verify-offline.ts` (Playwright, Chromium) según research R9 y [quickstart.md](quickstart.md) § 1:
  1. `npm run build` y `vite preview --port 4174 --strictPort` en segundo plano;
  2. abrir `http://localhost:4174/` y esperar `navigator.serviceWorker.controller`;
  3. `context.setOffline(true)` y recargar;
  4. comprobar que llega al lobby;
  5. registrar las peticiones a otros dominios y las fallidas, que deben ser cero;
  6. comprobar `document.fonts.check` de las 4 familias;
  7. sumar el tamaño de `dist/` listado en el precacheo de `dist/sw.js` (como mucho 15 MB);
  8. salir con código distinto de 0 ante cualquier fallo y cerrar el servidor.
- [x] T014 [US1] Ejecutar `npm run verify:offline` (`scripts/verify-offline.ts`) y corregir lo que falle. Comprobar en el navegador que los títulos y el cuerpo se ven igual que antes en los 3 temas.

**Checkpoint**: el juego se juega sin red en `localhost`. MVP.

## Phase 4: User Story 2 — Instalar el juego en el celular (P1)

**Goal**: icono propio, instalación desde Ajustes o con los pasos de iPhone, pantalla completa, y el juego servido con HTTPS en la red de casa.

**Independent Test**: [quickstart.md](quickstart.md) § 4. Con `npm run movil`, instalar en Android y en iPhone y abrir desde el icono a pantalla completa en las dos orientaciones.

### Tests for User Story 2

- [x] T015 [P] [US2] Pruebas de `getInstallOffer` en `tests/unit/pwa/installOffer.test.ts`. Casos:
  - instalado devuelve `none`;
  - con evento devuelve `prompt`;
  - iPhone o Mac táctil devuelve `ios-steps`;
  - otro navegador devuelve `none`;
  - también se prueba `detectIos(navigatorLike)`.
- [x] T016 [P] [US2] Pruebas del manifiesto en `tests/unit/pwa/manifest.test.ts`:
  - campos y valores de [contracts/manifest.md](contracts/manifest.md);
  - iconos 192, 512 y maskable 512;
  - que los archivos existan en `public/icons/`;
  - las metas de instalación en `index.html`.
- [x] T017 [P] [US2] Pruebas de `planCertificates` en `tests/unit/pwa/certPlan.test.ts`. Casos:
  - sin autoridad, crea la autoridad y el certificado;
  - todo vigente, no crea nada;
  - caduca en menos de 30 días, rehace el certificado;
  - la IP no está en los SAN, lo rehace y avisa del cambio de IP;
  - también se prueba `pickLanIp(interfaces)`, que ignora las interfaces virtuales y las no privadas.

### Icono (gate de aprobación, FR-005)

- [x] T018 [US2] Dibujar el icono en `src/pwa/appIcon.ts` con el kit de `src/game/cats` (contorno `LINE`, color plano):
  - cabeza de gato original sobre el azul `#14233f`, con aro dorado;
  - exporta `appIconSvg(size)` y `appIconMaskableSvg(size)`, con el dibujo dentro del 80 % central.
- [x] T019 [US2] Crear `docs/design/app-icon-sheet.html`, que muestra:
  - 512, 192, 180, 48 y 16 px;
  - las máscaras redonda, cuadrada redondeada y de gota;
  - una pantalla de inicio clara y otra oscura con iconos vecinos neutros;
  - la pestaña del navegador.
  Enseñarla al usuario. **No seguir con T020 sin su aprobación.**
- [x] T020 [US2] Crear `scripts/build-icons.ts` (Playwright) que rasteriza `appIcon.ts`:
  - escribe `public/icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` y `apple-touch-icon-180.png` (opaco), y además `public/favicon.svg`;
  - ejecutar `npm run icons` y commitear los PNG.

### Instalación

- [x] T021 [P] [US2] Crear `src/pwa/manifest.ts` con los valores de [contracts/manifest.md](contracts/manifest.md) y pasarlo a `VitePWA({ manifest })` en `vite.config.ts`, en lugar de `manifest: false`.
- [x] T022 [US2] Añadir a `index.html` las metas y enlaces de [contracts/manifest.md](contracts/manifest.md):
  - `theme-color`, `apple-mobile-web-app-capable`, `mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style` y `apple-mobile-web-app-title`;
  - el icono SVG y `apple-touch-icon`.
- [x] T023 [P] [US2] Crear `getInstallOffer()` y `detectIos()` en `src/pwa/installOffer.ts` según [data-model.md](data-model.md) § InstallOffer.
- [x] T024 [P] [US2] Añadir las claves `pwa.install.*` (heading, hint, button, iosShare, iosAdd, iosConfirm) en es, en, zh y fr en `src/i18n/translations.ts`.
- [x] T025 [US2] Crear `src/pwa/InstallSection.tsx` y `src/pwa/pwa.css` (solo `--ui-*`) según [contracts/ui.md](contracts/ui.md):
  - un fieldset con el botón que llama a `installPrompt.prompt()`, o la lista de pasos de iPhone, o nada;
  - montarlo en `src/screens/SettingsScreen.tsx` después de «Idioma».
- [x] T026 [US2] Comprobar en `npm run preview` (Chrome en `localhost`) que DevTools › Application › Manifest no da errores, que el juego es instalable y que, una vez instalado, se abre en su ventana sin la sección de instalar. *(Hecho con la auditoría de Chrome por CDP en `verify:offline`; abrir la app ya instalada en su ventana queda para T042.)*

### Red de casa con HTTPS (FR-013–FR-015)

- [x] T027 [P] [US2] Crear `scripts/https/certPlan.ts` con:
  - `planCertificates()` y `pickLanIp()` (puros);
  - `findOpenssl()`, `createCa(dir)`, `createServerCert(dir, ip, hostname)` y `readCertInfo(dir)` (llaman a OpenSSL).
  Todo según research R8 y [data-model.md](data-model.md) § Certificados.
- [x] T028 [US2] Crear `scripts/movil.ts` según [contracts/movil-command.md](contracts/movil-command.md):
  - busca OpenSSL y la IP de casa (`BC_LAN_IP` opcional);
  - prepara los certificados en `%LOCALAPPDATA%\battle-cats-web\https\` y escribe `state.json` con el aviso de cambio de IP;
  - ejecuta `npm run build` y luego `vite preview --host --port 4173 --strictPort` con `BC_HTTPS_DIR`;
  - imprime las dos direcciones.
- [x] T029 [US2] En `vite.config.ts`, cuando exista `process.env.BC_HTTPS_DIR`:
  - activar `preview.https` con `server.key` y `server.crt`;
  - añadir un plugin con `configurePreviewServer` que sirva solo `ca.crt` en `GET /certificado-casa.crt` con tipo `application/x-x509-ca-cert`.
- [x] T030 [P] [US2] Escribir `docs/movil-https.md`:
  - **Android**: descargar el certificado e ir a Ajustes › Seguridad › Cifrado y credenciales › Instalar certificado › Certificado de CA.
  - **iPhone**: descargar con Safari, Ajustes › General › VPN y gestión de dispositivos › Instalar, y luego Ajustes › General › Información › Ajustes de confianza de certificados.
  - Además: reservar la IP en el router, permitir Node en redes privadas del firewall, qué pasa si caduca o cambia la IP, y cómo instalar el juego.
- [x] T031 [P] [US2] Cambiar `battle-cats-web-movil` en `.claude/launch.json` para que ejecute `npm run movil`.
- [x] T032 [US2] Ejecutar `npm run movil` dos veces:
  - la primera crea los certificados y la segunda no regenera nada;
  - abrir `https://localhost:4173/` y `https://<IP>:4173/certificado-casa.crt` desde el PC;
  - comprobar con `openssl x509 -text` los SAN, la validez y el EKU.

**Checkpoint**: instalable en `localhost` y servible con HTTPS en la red de casa. La prueba en teléfonos reales la hace el usuario (T042).

## Phase 5: User Story 3 — Actualizar sin perder la partida ni cortar una batalla (P2)

**Goal**: aviso «Nueva versión lista» fuera de batalla, con «Actualizar» y «Luego».

**Independent Test**: [quickstart.md](quickstart.md) § 3.

- [x] T033 [P] [US3] Pruebas de `shouldShowUpdateNotice` en `tests/unit/pwa/updateNoticeRule.test.ts`. Casos:
  - sin versión no se ve;
  - en `Battle` no se ve;
  - en `Result`, `MainMenu` y `Title` sí se ve;
  - descartado no se ve.
- [x] T034 [P] [US3] Crear `shouldShowUpdateNotice(screen, state)` en `src/pwa/updateNoticeRule.ts`.
- [x] T035 [P] [US3] Añadir las claves `pwa.update.ready`, `pwa.update.apply` y `pwa.update.later` en los 4 idiomas en `src/i18n/translations.ts`.
- [x] T036 [US3] Crear `src/pwa/UpdateNotice.tsx`, con estilos en `src/pwa/pwa.css`, según [contracts/ui.md](contracts/ui.md):
  - `role="status"`, arriba y al centro bajo la barra superior, con zona segura;
  - «Actualizar» llama a `applyUpdate()` y «Luego» a `dismissUpdate()`;
  - montarlo en `src/App.tsx` con `screen`, después de `renderScreen`, dentro de la rama ya hidratada.
- [x] T037 [US3] Comprobar el flujo de [quickstart.md](quickstart.md) § 3 con dos builds en `npm run preview`:
  - aparece en el lobby y no en batalla;
  - «Actualizar» recarga con la partida intacta;
  - «Luego» y reabrir aplica la versión nueva;
  - en DevTools › Cache Storage solo queda la caché nueva.

## Phase 6: User Story 4 — La partida no se borra sola (P2)

**Goal**: pedir almacenamiento persistente una sola vez.

**Independent Test**: tras la primera etapa, `await navigator.storage.persisted()` es `true` en Chrome, y la marca existe en `localStorage`.

- [x] T038 [P] [US4] Pruebas de `requestPersistenceOnce` en `tests/unit/pwa/persistStorage.test.ts`. Casos:
  - sin API no hace nada;
  - ya persistente no pide;
  - con la marca no pide;
  - pide una vez y deja la marca;
  - si `persist()` rechaza, no lanza;
  - sin `localStorage`, pide como mucho una vez por sesión.
- [x] T039 [P] [US4] Crear `requestPersistenceOnce(storage, flags)` en `src/pwa/persistStorage.ts`. Los dos parámetros se inyectan, con `navigator.storage` y `localStorage` por defecto.
- [x] T040 [US4] Llamar a `requestPersistenceOnce()` en un `useEffect` de montaje de `src/screens/ResultScreen.tsx` y en el manejador de `appinstalled` de `src/pwa/registerPwa.ts`.

## Phase 7: Polish & Cross-Cutting

- [x] T041 Ejecutar `npx tsc -b && npx vitest run && npm run lint` y `npm run verify:offline`. Comprobar que `git diff --stat -- src/engine` está vacío y que no hay versión nueva de Dexie.
- [ ] T042 Pedir al usuario la prueba en teléfonos reales de [quickstart.md](quickstart.md) § 4: certificado, instalación en Android y iPhone, pantalla completa en las dos orientaciones, modo avión y tiempo de preparación (SC-001, SC-004, SC-009, SC-010). Anotar el resultado.
- [x] T043 [P] Actualizar `README.md`:
  - número de specs, archivos y pruebas;
  - párrafo de la 057;
  - comando `npm run movil` en «Cómo correrlo»;
  - quitar «instalación y sin conexión» de «Qué falta»;
  - añadir `src/pwa/` y `scripts/` al árbol.
- [x] T044 [P] Añadir el icono de la app a `docs/art/art-bible.md`.
- [x] T045 Marcar la spec 057 como Implementada en `specs/057-instalacion-sin-conexion/spec.md`, con una sección Verificación que diga qué se probó y qué no.

## Dependencies & Execution Order

- **Setup (T001–T003)**: no depende de nada.
- **Foundational (T004–T006)**: depende de T001 y T002, y bloquea las historias.
- **US1 (T007–T014)**: depende de Foundational. Es el MVP.
- **US2 (T015–T032)**: depende de T012, porque el manifiesto se pasa al mismo `VitePWA`.
  - T020 espera la aprobación de T019.
  - T021 y T022 esperan a T020 (los iconos deben existir).
  - La subfase HTTPS (T027–T032) solo depende de Setup y se puede adelantar.
- **US3 (T033–T037)**: depende de Foundational y de T012. Es independiente de US2.
- **US4 (T038–T040)**: depende de Foundational. Es independiente de US2 y US3.
- **Polish (T041–T045)**: al final.

```text
Setup → Foundational → US1 (MVP) ─┬─ US2 (icono: gate de aprobación) ─┐
                                  ├─ US3 ─────────────────────────────┼─ Polish
                                  └─ US4 ─────────────────────────────┘
HTTPS (T027–T032) puede ir en paralelo desde Setup.
```

## Parallel Opportunities

- **Setup**: T002 y T003.
- **US1**: T007, T008, T010 y T011 tocan archivos distintos.
- **US2**:
  - las pruebas T015, T016 y T017;
  - después T023 y T024 mientras se espera la aprobación del icono (T019);
  - y T027, T030 y T031 de la subfase HTTPS.
- **US3 y US4**: T033–T035 y T038–T039 entre sí y con US2.
- **Polish**: T043 y T044.

## Implementation Strategy

1. **MVP**:
   - Setup, Foundational y US1.
   - Con eso el juego ya se juega sin red en `localhost` y no depende de Google Fonts.
2. **Icono**:
   - Enseñar la hoja (T019) en cuanto termine el MVP.
   - Mientras el usuario decide, avanzar con HTTPS (T027–T032), US3 y US4.
3. **Con el icono aprobado**: T020–T026, y la prueba en teléfonos reales (T042).
4. **Cierre**: Polish.
