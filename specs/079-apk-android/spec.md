# Spec 079 — APK de Android

El juego se instala en un teléfono Android (8.0 o más nuevo) desde un archivo `.apk`, sin tienda ni servidor.

- Funciona sin conexión: la APK trae todos los archivos y no usa service worker.
- Pantalla completa sin barras del sistema; gira con el teléfono; icono y arranque con el arte de la spec 057.
- Atrás cierra la ventana abierta como en la web; sin nada que cerrar, manda la app al fondo.
- «Guardar copia» abre el menú de compartir; «Cargar copia» usa el selector de archivos del teléfono.
- La partida de la APK es independiente de la del navegador: se pasa con la copia (spec 058).
- La versión web no cambia. No toca `src/engine/` ni Dexie.

Fuera de alcance: firma de publicación, Google Play, iPhone.
