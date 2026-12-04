# Research: Instalación en el celular y modo sin conexión

Decisiones de la fase 0 del plan. Cada una dice qué se eligió, por qué y qué se descartó.

## R1. Letras dentro del juego

- **Decisión**: paquetes `@fontsource-variable/{baloo-2,cinzel,outfit,plus-jakarta-sans}` (5.3.0, licencia OFL-1.1), importados desde `src/fonts.ts`, que `main.tsx` carga antes que nada. Solo se importan los subconjuntos `latin` y `latin-ext`, que cubren español, inglés y francés.
- **Por qué**:
  - Vite copia los `.woff2` al build con hash, así que se guardan para usar sin red como el resto del juego y no hace falta ninguna petición externa (FR-002).
  - Una fuente variable por familia cubre todos los pesos que se usan hoy (400–800) con un solo archivo por subconjunto: unos 8 archivos en lugar de 28.
- **Consecuencias**:
  - Fontsource llama a estas familias «Cinzel Variable», «Baloo 2 Variable», etc. Los tres temas (`src/theme/presets/*.ts`) ponen ese nombre primero y conservan el antiguo como reserva, por ejemplo `'Cinzel Variable', Cinzel, Georgia, serif`.
  - El chino (`zh`) usa las letras del sistema, igual que hoy: Google Fonts tampoco servía esas familias en chino.
  - Si el paquete no trae CSS separado por subconjunto, se importa su CSS completo y el precacheo excluye los `.woff2` de otros subconjuntos (`cyrillic`, `greek`, `vietnamese`).
- **Descartado**:
  - Paquetes estáticos `@fontsource/*`: más archivos y más peso.
  - Descargar los `.woff2` de Google Fonts a mano: no hay versión ni licencia trazable, y actualizarlos es manual.

## R2. Copia para usar sin red (service worker)

- **Decisión**: `vite-plugin-pwa` 2.0 (admite Vite 8) en modo `generateSW` con `registerType: 'prompt'`. Va con `workbox-window` y se registra a mano con `virtual:pwa-register`, no con el registro automático.
- **Configuración de Workbox**:
  - `globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,webmanifest}']`.
  - `cleanupOutdatedCaches: true` (FR-008).
  - `navigateFallback: 'index.html'`.
  - `maximumFileSizeToCacheInBytes: 5 MiB`, porque el bloque de Pixi puede pasar del límite de 2 MiB por defecto.
  - Sin `skipWaiting` ni `clientsClaim` automáticos: la versión nueva espera a que el jugador acepte el aviso o cierre el juego (FR-007).
- **Desarrollo**: `devOptions.enabled: false`, así que con `npm run dev` no se registra nada (FR-011). El registro solo ocurre con `import.meta.env.PROD`.
- **Buscar versiones**: `registration.update()` corre al abrir el juego y al volver a la pestaña (`visibilitychange`), con un mínimo de 30 minutos entre revisiones. No basta con que el navegador revise `sw.js` al navegar: en la prueba con dos builds, Chromium no encontró la versión nueva al recargar hasta que se llamó a `update()`.
- **Pixi**: los bloques que Pixi carga bajo demanda (WebGL, WebGPU, workers) son archivos del build, así que el patrón los incluye. Los workers de Pixi se crean desde `blob:` y no usan la red.
- **Descartado**:
  - Escribir el service worker a mano: unas 100 líneas de lógica delicada (versiones, limpieza, respuesta de reserva) que Workbox ya resuelve y prueba.
  - `registerType: 'autoUpdate'`: recargaría en mitad de una batalla.

## R3. Manifiesto y metadatos de instalación

- **Decisión**: manifiesto generado por el plugin desde `vite.config.ts`:
  - `name: 'Battle Cats Web'` (marca `classic` activa) y `short_name: 'Battle Cats'`.
  - `id: '/'`, `start_url: '/'`, `scope: '/'`, `lang: 'es'`.
  - `display: 'standalone'` con `display_override: ['fullscreen']`: pantalla completa en Android y la variante sin barra del navegador en iPhone.
  - `orientation: 'any'`.
  - `background_color` y `theme_color` en `#14233f`, el arranque del fondo de Citadel Gold.
- **En `index.html`**:
  - Se quitan los tres `<link>` a Google Fonts.
  - Se añaden `theme-color`, `apple-mobile-web-app-capable`, `mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style=black-translucent`, `apple-mobile-web-app-title`, `apple-touch-icon` y `icon` (SVG).
  - Un `<style>` mínimo pinta `html` en `#14233f` desde el primer fotograma, sin destello blanco.
- **iPhone**: Safari no genera la pantalla de arranque a partir del manifiesto. Se queda el color de fondo inmediato. Las imágenes de arranque por modelo de iPhone quedan fuera por YAGNI (Constitución § VII).
- **Descartado**: un `manifest.webmanifest` estático en `public/`. El plugin lo enlaza y lo incluye en el precacheo sin pasos extra.

## R4. Icono

- **Decisión**: el arte del icono vive en `src/pwa/appIcon.ts`, como cadenas SVG con el kit de las bases y los gatos (`catKit`).
  - Es una cabeza de gato original con el contorno de tinta del juego, sobre el azul de Citadel Gold con un aro dorado.
  - La variante «maskable» deja el dibujo dentro del 80 % central.
- **Aprobación (FR-005)**: antes de rasterizarlo se presenta en `docs/design/app-icon-sheet.html`. La hoja muestra los tamaños, las máscaras redonda, cuadrada y de gota, el aspecto en una pantalla de inicio clara y oscura, y la pestaña.
- **Rasterizado**: `scripts/build-icons.ts` usa Playwright, que ya está en las devDependencies y tiene Chromium instalado, para escribir en `public/icons/`:
  - `icon-192.png`, `icon-512.png` e `icon-maskable-512.png`;
  - `apple-touch-icon-180.png`, opaco porque iOS rellena de negro la transparencia;
  - además `public/favicon.svg`.
  Los PNG se commitean y el script solo se vuelve a correr si cambia el arte.
- **Descartado**: `@vite-pwa/assets-generator`, porque añade `sharp` (binario nativo) para algo que Playwright ya hace.

## R5. Ofrecer la instalación

- **Decisión**: `src/pwa/registerPwa.ts` escucha `beforeinstallprompt` y `appinstalled` desde `main.tsx`, antes de montar React, porque el evento llega pronto. El evento se guarda en `usePwaStore` (Zustand), y la función pura `getInstallOffer()` decide qué mostrar en Ajustes:
  - `'prompt'`: el navegador ofrece el diálogo (Chrome o Edge en Android y escritorio).
  - `'ios-steps'`: iPhone o iPad (incluido el iPad que se presenta como Mac táctil) sin estar instalado. Los pasos valen para cualquier navegador de iOS 16.4 o posterior.
  - `'none'`: ya instalado (`display-mode: standalone` o `fullscreen`, o `navigator.standalone`), o un navegador sin soporte.
- **Descartado**: mostrar pasos para Firefox Android y otros navegadores. La spec pide no mostrar nada si el navegador no lo permite.

## R6. Aviso de versión nueva

- **Decisión**: `registerSW({ onNeedRefresh })` pone `updateReady = true` en `usePwaStore`.
  - `<UpdateNotice screen={screen} />` se monta en `App` y se muestra si `updateReady` y la pantalla no es `Battle`.
  - «Actualizar» llama a `updateSW(true)`, que activa la versión que espera y recarga.
  - Si el jugador lo ignora, la versión nueva se activa al cerrarse todas las pestañas o la app, es decir, en la siguiente apertura en frío (SC-006).
- **El resultado es seguro**: `grantVictory` guarda las recompensas en `BattleScreen` antes de pasar a `Result`, así que recargar desde el resultado no pierde nada.
- **Dos pestañas**: cada una recibe `onNeedRefresh` y muestra su aviso. Ninguna recarga sola.

## R7. Pedir que no se borre la partida

- **Decisión**: `requestPersistenceOnce()` en `src/pwa/persistStorage.ts`:
  - Si `navigator.storage?.persist` existe, el almacenamiento aún no es persistente y no hay marca previa en `localStorage` (`battle-cats-web:persist-asked`), deja la marca y lo pide.
  - Se llama al montar `ResultScreen`, con cualquier resultado, y al recibir `appinstalled`.
  - Si falla o se niega, no hace nada más (FR-009).
- **Por qué `localStorage`**: la marca no es progreso del jugador (Constitución § V). Así no se toca el esquema ni las migraciones de Dexie.

## R8. HTTPS en la red de casa

- **Decisión**: un comando `npm run movil` que ejecuta `node scripts/movil.ts`. Node 24 ejecuta TypeScript borrando los tipos. El script hace esto en orden:
  1. **Busca OpenSSL**: primero en el `PATH`; si no, en las rutas de Git para Windows (`C:\Program Files\Git\usr\bin` y `mingw64\bin`). En este PC hay OpenSSL 3.5.4.
  2. **Elige carpeta**: guarda los certificados en `%LOCALAPPDATA%\battle-cats-web\https\`, fuera del repositorio.
  3. **Crea la autoridad de casa** si falta: RSA 2048, SHA-256, 10 años, `basicConstraints=critical,CA:TRUE` y `keyUsage=keyCertSign,cRLSign`. Su clave privada nunca sale de esa carpeta.
  4. **Crea el certificado del PC** si falta, si caduca en menos de 30 días o si la IP de la red de casa ya no está entre sus SAN:
     - validez de 800 días, por debajo del tope de 825 de iOS para autoridades instaladas por el usuario;
     - SAN: la IP de la red de casa, `127.0.0.1`, `localhost` y `<equipo>.local`;
     - `extendedKeyUsage=serverAuth`.
     La decisión de rehacerlo es la función pura `planCertificates()`, con pruebas.
  5. **Avisa si la IP cambió** respecto a la última vez (`state.json`): el teléfono vería otro sitio y otra partida (FR-014). Recomienda reservar la IP en el router.
  6. **Construye y sirve**: ejecuta `npm run build` y luego `vite preview --host --port 4173 --strictPort` con `BC_HTTPS_DIR` apuntando a la carpeta.
     - Con esa variable, `vite.config.ts` activa `preview.https`.
     - Un pequeño plugin de `configurePreviewServer` sirve el certificado público de la autoridad en `/certificado-casa.crt`, con tipo `application/x-x509-ca-cert`.
  7. **Imprime** la dirección del juego y la del certificado.
- **Primer paso en cada teléfono**: abrir `https://<IP>:4173/certificado-casa.crt`, aceptar el aviso del navegador esa única vez, instalar el certificado y marcarlo como confiable. `docs/movil-https.md` explica el proceso para Android y para iPhone (Ajustes › General › Información › Confiar en certificados). A partir de ahí no hay avisos (SC-009).
- **Descartado**:
  - `mkcert`: no está instalado y habría que descargarlo.
  - `@vitejs/plugin-basic-ssl`: genera un certificado suelto sin autoridad, en el que un iPhone no puede confiar del todo, y el service worker no se registra con un error de certificado.
  - GitHub Pages: descartado por el usuario.

## R9. Verificación

- **Pruebas unitarias** (Vitest), sobre funciones puras con dobles sencillos:
  - `getInstallOffer`;
  - cuándo se muestra el aviso (`shouldShowUpdateNotice`);
  - `requestPersistenceOnce` con un `storage` falso;
  - `planCertificates`;
  - que `index.html` no tenga URLs externas;
  - que el manifiesto exportado desde `src/pwa/manifest.ts` tenga los campos y los iconos que exige la instalación.
- **Prueba sin red automatizada**: `scripts/verify-offline.ts` con Playwright:
  1. construye y sirve en `localhost`, que cuenta como contexto seguro;
  2. abre el juego y espera a que el service worker controle la página;
  3. corta la red con `context.setOffline(true)` y recarga;
  4. comprueba que se llega al lobby, que no hubo peticiones fallidas ni a otros dominios y que las letras cargaron (`document.fonts.check`).
  También mide el tamaño total del precacheo para SC-007.
- **A mano en teléfonos reales**: instalación, pantalla completa, aviso de versión y certificado, según `quickstart.md`.
