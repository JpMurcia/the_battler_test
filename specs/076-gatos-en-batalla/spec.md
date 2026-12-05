# Spec 076: gatos en batalla y su ficha

## Contexto

Al validar el combate en un móvil apaisado (900×420), los gatos medían unos 27 px de alto en un escenario de 210 px. La regla de la spec 045 escala desde un canvas de 1256×535 y, en pantallas bajas, chocaba con el mínimo. Además, al mantener pulsado un gato solo aparecía texto: rol, rasgo y «Sin habilidades especiales».

## Requisitos

- **FR-001** En pantallas bajas el Gato Básico mide hasta el 26 % del alto del canvas, sin pasar del 7 % del ancho ni del tamaño de referencia (64 px). En el canvas de referencia nada cambia.
- **FR-002** Las bases crecen con las unidades, pero nunca pasan del 85 % del espacio sobre el carril. El carril baja al 68 % del alto, para dejar sitio a los gatos más grandes.
- **FR-003** Al mantener pulsado un gato se abre una ficha breve (unos 280 px de ancho), sin cifras:
  - el nombre;
  - sus habilidades, cada una en una línea con su icono: tipo de ataque, habilidades (también las del Cuerpo Ototo y los orbes), efecto que aplica, resistencias e inmunidades;
  - «Fuerte contra», con los rasgos a los que hace más daño o puede eliminar de un golpe.
  - *Cambio pedido por el usuario:* la primera versión mostraba también nivel, vida, daño, alcance, velocidad, coste y recarga.
- **FR-004** Mientras se mantiene pulsado, una barra se llena en la ficha durante lo que dura la pulsación larga (450 ms). Al abrirse suena el toque. Ese toque no despliega al gato.
- **FR-005** Las habilidades de la ficha salen de la misma función que usa el despliegue (`getBattleCatLoadout`), así que siempre coinciden.
- **FR-006** La barra de despliegue tiene sitio para 10 gatos, el tamaño del equipo, en dos filas de cinco como en el prototipo. Cada ficha muestra el dibujo y el coste en la esquina; los huecos libres se ven como casillas de borde discontinuo. Antes solo se veían los 6 primeros.

## Fuera de alcance

- Matemática del motor (`src/engine/`).
- El rediseño de la pausa y del cañón: tiene su propio mockup (`docs/design/battle-pause-powers.html`), pendiente de aprobación.
