/**
 * specs/057 (FR-002, research R1). Las cuatro familias de letra viajan con el juego: Vite copia los `.woff2` al build y
 * el service worker los guarda para jugar sin red. Fontsource las llama «… Variable»; los temas ponen ese nombre
 * primero y el antiguo como reserva. Cada CSS declara todos sus subconjuntos con `unicode-range`: el navegador solo
 * descarga los que usa el texto, y todos juntos pesan unos 400 KB.
 */
import '@fontsource-variable/baloo-2/wght.css'
import '@fontsource-variable/cinzel/wght.css'
import '@fontsource-variable/outfit/wght.css'
import '@fontsource-variable/plus-jakarta-sans/wght.css'
