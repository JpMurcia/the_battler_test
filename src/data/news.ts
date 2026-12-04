/** specs/026-navegacion-hub-mockup (FR-008, data-model.md § NewsEntry). Catálogo estático del Buzón de
 * Noticias — sin backend, sin feed en vivo (Assumptions). */
export interface NewsEntry {
  id: string
  title: string
  date: string // ISO YYYY-MM-DD
  body: string
}

/** Ordenadas de más reciente a más antigua — hitos ya shippeados del proyecto (research.md Decisión 6).
 * specs/058 (US2): sin la del reskin neón, que ya no existe, y con las novedades de noviembre y diciembre. */
export const NEWS_ENTRIES: NewsEntry[] = [
  {
    id: 'news-celular',
    title: 'En tu celular, con copia de seguridad',
    date: '2026-12-04',
    body: 'Instálalo como app y juega sin conexión. En Configuración puedes guardar una copia de tu partida y cargarla en otro dispositivo.',
  },
  {
    id: 'news-torres',
    title: 'Torres de batalla',
    date: '2026-12-03',
    body: 'La atalaya felina y la guarida enemiga se agrietan, humean y tiemblan con cada golpe. El cañón muestra su carga.',
  },
  {
    id: 'news-sonido',
    title: 'Música y efectos',
    date: '2026-12-02',
    body: 'Una melodía para el lobby, otra para la batalla y efectos para cada golpe, cápsula y botón. Ajusta el volumen en Configuración.',
  },
  {
    id: 'news-idiomas',
    title: 'Juega en cuatro idiomas',
    date: '2026-12-01',
    body: 'Español, inglés, chino y francés: botones, gatos, enemigos, etapas y misiones. El botón Atrás del celular ya cierra ventanas.',
  },
  {
    id: 'news-progresion',
    title: 'Progresión reajustada',
    date: '2026-11-30',
    body: 'El nivel mejora vida y daño, el tope sube a 30 tras el Capítulo 1 y se abren los talentos. Las 48 etapas se reajustaron.',
  },
  {
    id: 'news-personajes',
    title: '65 personajes dibujados a mano',
    date: '2026-11-29',
    body: 'Cada gato y cada enemigo tiene dibujo propio, animado por piezas, y cada forma se nota a simple vista.',
  },
  {
    id: 'news-galeria',
    title: 'Galería de personajes',
    date: '2026-11-28',
    body: 'Consulta a tus aliados y enemigos con su ficha animada, sus formas, sus relatos y escenas que se desbloquean al subir de nivel.',
  },
  {
    id: 'news-lobby',
    title: 'Nuevo lobby y tres temas',
    date: '2026-11-27',
    body: 'Un lobby con escena animada que puedes personalizar y tres estilos visuales para elegir en Configuración.',
  },
  {
    id: 'news-batalla-viva',
    title: 'Batallas más vivas',
    date: '2026-11-17',
    body: 'Los gatos reaccionan a los golpes, caen con estilo, aparecen con un salto y retroceden al ser empujados. Todo se ve bien en cualquier pantalla.',
  },
  {
    id: 'news-cat-combos',
    title: 'Cat Combos',
    date: '2026-08-23',
    body: 'Lleva la combinación exacta de gatos a la batalla y activa bonificaciones pasivas de equipo.',
  },
  {
    id: 'news-gacha',
    title: 'Cápsula de Gatos',
    date: '2026-08-20',
    body: 'Nuevo sistema de gacha completo: banners, tasas de rareza, Almacén de cápsulas e intercambio por XP o NP.',
  },
  {
    id: 'news-mapa-etapas',
    title: 'Mapa de Etapas Visual',
    date: '2026-08-16',
    body: 'La selección de nivel ahora es un mapa navegable, con nodos por etapa y panel de detalle.',
  },
]
