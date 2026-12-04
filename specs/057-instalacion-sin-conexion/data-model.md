# Data Model: Instalación en el celular y modo sin conexión

La partida en Dexie no cambia: no hay versión ni migración nueva. Lo que sigue es estado de la app instalable, que no es progreso del jugador.

## PwaState (`usePwaStore`, en memoria)

| Campo | Tipo | Origen | Notas |
|---|---|---|---|
| `installPrompt` | `BeforeInstallPromptEvent \| null` | `beforeinstallprompt` | Se guarda para abrir el diálogo desde Ajustes. Vuelve a `null` tras usarlo o al instalar. |
| `installed` | `boolean` | `display-mode` (`standalone`/`fullscreen`), `navigator.standalone` o `appinstalled` | Con `true` no se ofrece instalar. |
| `updateReady` | `boolean` | `onNeedRefresh` de `registerSW` | Hay una versión nueva esperando. |
| `updateDismissed` | `boolean` | «Luego» en el aviso | Oculta el aviso el resto de la sesión. La versión se aplica en la siguiente apertura en frío. |
| `applyUpdate` | `(() => Promise<void>) \| null` | `registerSW` | Activa la versión que espera y recarga. `null` en desarrollo o sin soporte. |

**Transiciones**:

- **Instalación**: `installPrompt: null → evento` (el navegador lo ofrece) `→ null` (el jugador acepta o rechaza el diálogo, o llega `appinstalled`).
- **Versión nueva**: `updateReady: false → true` (versión nueva descargada). Al aceptar el aviso, la página se recarga en la versión nueva, donde `updateReady` vuelve a ser `false`. Si se ignora el aviso, sigue en `true` hasta cerrar el juego.

## InstallOffer (derivado, función pura)

`getInstallOffer({ installed, hasPrompt, isIos }) → 'prompt' | 'ios-steps' | 'none'`

1. Con `installed`, devuelve `'none'`.
2. Con `hasPrompt`, devuelve `'prompt'`.
3. Con `isIos`, devuelve `'ios-steps'`.
4. En otro caso, devuelve `'none'`.

`isIos` es verdadero en iPhone, iPad o iPod, y también en un Mac táctil (`navigator.platform === 'MacIntel'` y `maxTouchPoints > 1`).

## Aviso de versión (derivado, función pura)

`shouldShowUpdateNotice(screen, { updateReady, updateDismissed }) = updateReady && !updateDismissed && screen !== 'Battle'`

## Marca de persistencia (`localStorage`)

| Clave | Valor | Regla |
|---|---|---|
| `battle-cats-web:persist-asked` | `'1'` | Se escribe antes de llamar a `navigator.storage.persist()`. Si ya existe, no se vuelve a pedir. Si `localStorage` no está disponible, se pide como mucho una vez por sesión. |

## Certificados de casa (archivos en el PC, fuera del repositorio)

Carpeta: `%LOCALAPPDATA%\battle-cats-web\https\`

| Archivo | Contenido | Vida |
|---|---|---|
| `ca.key` | Clave privada de la autoridad de casa | 10 años. Nunca se sirve ni se commitea. |
| `ca.crt` | Certificado público de la autoridad | Se sirve en `/certificado-casa.crt`. Cada teléfono lo instala una vez. |
| `server.key`, `server.crt` | Certificado del PC firmado por la autoridad | 800 días. Se rehace si falta, si caduca en menos de 30 días o si la IP de casa ya no está en sus SAN. |
| `state.json` | `{ lastIp, serverSans, serverNotAfter }` | Sirve para avisar si la IP cambió y para decidir si se rehace el certificado sin llamar a OpenSSL. |

**Decisión** (función pura): `planCertificates({ caExists, server: { exists, notAfter, sans } | null, lanIp, previousIp, now })` devuelve `{ createCa, createServer, ipChanged, reasons[] }`.
