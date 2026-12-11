# Plan 079

- Capacitor 9 (`capacitor.config.json`, proyecto `android/`), plugins `app`, `filesystem` y `share`.
- `src/native/`: detección de la APK, Atrás y compartir archivo.
- `scripts/build-android-icons.ts` (`npm run icons:android`) y `scripts/apk.ts` (`npm run apk` → `apk/battle-cats-web.apk`).
- Herramientas fuera del repo, en la carpeta `android-dev` del usuario: JDK 21 (Temurin) y SDK de Android (plataforma 37.0).
- APK de depuración, firmada con la clave de depuración de este PC: para actualizar sin perder la partida hay que generarla en el mismo PC.
