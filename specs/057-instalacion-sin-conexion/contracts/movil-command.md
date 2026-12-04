# Contract: `npm run movil`

Sirve el juego en la red de casa con HTTPS (FR-013–FR-015). Solo Windows.

## Entrada

- Sin argumentos.
- Opcional: la variable `BC_LAN_IP` fuerza la IP cuando el PC tiene varias interfaces privadas.

## Pasos y salida

1. **Busca OpenSSL**: primero en el `PATH`; después en `C:\Program Files\Git\usr\bin\openssl.exe` y `C:\Program Files\Git\mingw64\bin\openssl.exe`. Si no lo encuentra, termina con código 1 y el mensaje «Instala Git para Windows o añade OpenSSL al PATH».
2. **Elige la IP de casa**: la primera IPv4 privada (`192.168/16`, `10/8` o `172.16/12`) de una interfaz activa que no sea virtual, como `vEthernet`, `VirtualBox` o `WSL`. Si no hay ninguna, termina con código 1.
3. **Prepara los certificados**: aplica `planCertificates()` y crea lo que haga falta en `%LOCALAPPDATA%\battle-cats-web\https\`. Por cada cambio imprime una línea en español, por ejemplo «Creé la autoridad de casa: instálala en cada teléfono (ver docs/movil-https.md)».
4. **Avisa si la IP cambió** con el texto: «⚠ La IP cambió de A a B: en el teléfono será otro sitio, sin la partida anterior. Reserva la IP en el router.»
5. **Construye** con `npm run build`. Si falla, termina con su código.
6. **Sirve**: `vite preview --host --port 4173 --strictPort` con `BC_HTTPS_DIR=<carpeta>`. Con esa variable, `vite.config.ts`:
   - lee `server.key` y `server.crt` para `preview.https`;
   - sirve `ca.crt` en `GET /certificado-casa.crt` con `Content-Type: application/x-x509-ca-cert`;
   - no sirve ningún otro archivo de esa carpeta.
7. **Imprime** las dos direcciones:
   - `Juego:       https://<IP>:4173/`
   - `Certificado: https://<IP>:4173/certificado-casa.crt  (solo la primera vez en cada teléfono)`

## Garantías

- Los certificados y su clave nunca se escriben dentro del repositorio.
- Sin `BC_HTTPS_DIR`, `vite preview` y `npm run dev` se comportan como hoy.
- Si se ejecuta dos veces seguidas sin cambios, no se regenera ningún certificado.
