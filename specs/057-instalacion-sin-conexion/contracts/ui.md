# Contract: interfaz de instalación y actualización

Todo usa tokens `--ui-*`, se ve en los tres temas y tiene sus textos en `es`, `en`, `zh` y `fr` (FR-010).

## Ajustes › «Instalar juego» (`InstallSection`)

Es un `<fieldset>` con `<legend>` `pwa.install.heading` («Instalar juego»), igual que «Tema» y «Sonido». Muestra una sola variante según `getInstallOffer()`:

| Oferta | Contenido |
|---|---|
| `'prompt'` | Un texto `pwa.install.hint` («Juega a pantalla completa y sin conexión desde tu pantalla de inicio») y un botón `pwa.install.button` («Instalar juego»). El botón llama a `installPrompt.prompt()`. Cuando el diálogo termina, `installPrompt` pasa a `null`. |
| `'ios-steps'` | El mismo texto y una lista ordenada: 1. `pwa.install.iosShare` («Toca el botón Compartir»); 2. `pwa.install.iosAdd` («Elige «Añadir a pantalla de inicio»»); 3. `pwa.install.iosConfirm` («Toca «Añadir»»). |
| `'none'` | No se muestra el `fieldset`. |

## Aviso «Nueva versión lista» (`UpdateNotice`)

- **Cuándo se ve**: si `shouldShowUpdateNotice(screen, state)`. Nunca en `Battle`.
- **Posición**: arriba y al centro, bajo la barra superior del lobby, sin tapar los botones principales y respetando `env(safe-area-inset-top)`. Abajo taparía la barra de accesos y el botón de batalla.
- **Accesibilidad**: `role="status"` y `aria-live="polite"`.
- **Contenido**: el texto `pwa.update.ready` («Nueva versión lista») y dos botones:
  - `pwa.update.apply` («Actualizar») llama a `applyUpdate()`;
  - `pwa.update.later` («Luego») oculta el aviso durante esta sesión. La versión se aplica al abrir el juego de nuevo.
- **Sonido**: los clics usan el sonido delegado `tap` (`specs/055`).

## Claves nuevas en `src/i18n/translations.ts`

`pwa.install.heading`, `pwa.install.hint`, `pwa.install.button`, `pwa.install.iosShare`, `pwa.install.iosAdd`, `pwa.install.iosConfirm`, `pwa.update.ready`, `pwa.update.apply`, `pwa.update.later`. Cada una tiene sus 4 idiomas.
