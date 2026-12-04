# Quickstart: comprobar instalación y modo sin conexión

## Requisitos

- Git para Windows, que trae OpenSSL.
- Node 24.
- `npm install` hecho.
- Para la parte del teléfono: un Android con Chrome y un iPhone con iOS 16.4 o posterior, en la misma red de casa que el PC.

## 1. Verificación automática

```powershell
npx tsc -b; if ($?) { npx vitest run }; if ($?) { npm run lint }
```

Debe pasar en verde. Las pruebas nuevas cubren `getInstallOffer`, `shouldShowUpdateNotice`, `requestPersistenceOnce`, `planCertificates`, el manifiesto y que `index.html` no tenga URLs externas.

```powershell
npm run verify:offline
```

Construye, sirve en `localhost` y abre el juego con Playwright. Espera a que el service worker controle la página, corta la red, recarga y comprueba lo siguiente:

- se llega al lobby;
- cero peticiones a otros dominios y cero peticiones fallidas;
- `document.fonts.check` es verdadero para las 4 familias;
- el precacheo ocupa 15 MB o menos (SC-007), e imprime el total.

## 2. En el navegador del PC (`localhost`)

1. Ejecuta `npm run build` y luego `npm run preview`, y abre `http://localhost:4173/`.
2. En DevTools › Application:
   - el manifiesto no muestra errores y los iconos se ven;
   - el service worker está activo.
3. Pon la red en «Offline» y recarga. Juega una etapa y gana: el progreso se conserva al recargar (SC-002).
4. Comprueba que `npm run dev` no registra ningún service worker (FR-011).

## 3. Aviso de versión

1. Con el juego abierto en el lobby desde `npm run preview`, cambia cualquier texto, vuelve a construir y vuelve a servir.
2. Vuelve a la pestaña: aparece «Nueva versión lista». Toca «Actualizar»: recarga con el cambio y la partida intacta.
3. Repite con una batalla en curso: el aviso no aparece hasta el resultado.
4. Repite tocando «Luego», cierra la pestaña y vuelve a abrir: ya está la versión nueva.

## 4. Teléfonos (red de casa)

```powershell
npm run movil
```

1. **Primera vez en cada teléfono**: abre la dirección «Certificado» que imprime el comando, acepta el aviso esa única vez e instala el certificado según [docs/movil-https.md](../../docs/movil-https.md).
2. **Abre la dirección «Juego»**: no debe salir ningún aviso de seguridad (SC-009).
3. **Android**: en Ajustes aparece «Instalar juego». Instálalo, ábrelo desde el icono y comprueba que se ve a pantalla completa en vertical y en horizontal (SC-004).
4. **iPhone**: en Ajustes salen los pasos. Añádelo a la pantalla de inicio y ábrelo desde el icono.
5. **Sin red**: con el juego ya instalado, activa el modo avión y ábrelo. Debe llegar al lobby en menos de 3 s (SC-001) y dejar jugar una etapa.
6. **Tiempo**: preparar un teléfono nuevo entero debe llevar menos de 5 minutos (SC-010).

## 5. Lo que no debe cambiar

- `git diff --stat -- src/engine` vacío.
- Ninguna versión nueva de Dexie.
- Las letras se ven igual que antes en los tres temas.
