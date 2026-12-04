# Feature Specification: Pantallas según el mockup

**Feature Branch**: `master`
**Created**: 2026-12-03
**Status**: Implementada (2026-12-03)
**Input**: «ve ajustando el diseño de tienda, misiones, tesoro, almacén, cápsula según los mockups; personajes y sus estadísticas como los mockups»

Referencia: `docs/design/mlbb-ui-prototype.html` (aprobado 2026-12-02). Solo cambia la presentación: precios, misiones, tesoros, tasas y cifras son los del juego.

## Requisitos

- **FR-001**: Tienda, Misiones, Tesoros y Almacén se abren como hojas centradas del tamaño de su contenido, con título fijo, cierre arriba a la derecha y cuerpo desplazable.
- **FR-002**: Cada artículo, misión, tesoro, estadística, rasgo y habilidad lleva icono ilustrado propio.
- **FR-003**: Tienda: tarjetas con ilustración, nombre, efecto, cantidad poseída y botón con precio. Los ítems de evolución muestran al personaje.
- **FR-004**: Misiones: cabecera con cobradas y tiempo hasta la renovación; filas con barra, recompensa y estado.
- **FR-005**: Tesoros: por colección, bono, barra y un medallón por tesoro; los que faltan, sin nombre.
- **FR-006**: Almacén: hoja propia, con las acciones en cada tarjeta. Canjear un gato nuevo sigue pidiendo confirmación y «Activar todas» se mantiene.
- **FR-007**: Cápsula a pantalla completa con escaparate por banner y saldo; «Ver tasas» muestra barra de reparto, probabilidad por personaje, destacados y obtenidos.
- **FR-008**: Personajes a pantalla completa: filtros a la vista, tarjetas de rareza con nivel y equipo. Los no obtenidos no revelan nombre ni se abren.
- **FR-009**: Ficha: estadísticas ilustradas en dos columnas, habilidades con descripción, «Fuerte contra» y formas como miniaturas.
- **FR-010**: Se cumplen 12 tamaños × 3 temas, texto ≥ 13 px, controles ≥ 44 px, contraste AA, teclado y 4 idiomas en los textos nuevos.

## Diferencias aceptadas con el mockup

- No hay lata de sardinas ni cuarta misión: serían contenido nuevo.
- Los tesoros no tienen grado (oro, plata, bronce): el juego no lo guarda.
- La forma «Variante» solo aparece en Extras, donde ya existe.

## Fuera de alcance

Motor, datos, persistencia, mapa, batalla, perfil y noticias.
