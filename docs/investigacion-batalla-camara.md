# Investigación: barra de iconos, gigantes y cámara en batalla — 2026-12-11

**Pregunta del usuario** (con captura de un juego del género): los huecos de despliegue son iconos y no personajes enteros, son más pequeños, hay personajes gigantescos y el campo es más largo que la pantalla, con zoom para acercar o alejar.

**Regla del proyecto**: se toman ideas de mecánica del género (cámara, tamaños, iconos), nunca el aspecto, los nombres ni el diseño de ningún juego concreto.

## 1. Cómo estamos hoy (medido en el código)

| Aspecto | Nosotros | Captura de referencia |
|---|---|---|
| Ficha de despliegue | Personaje **entero** en una ficha de 56–84 px de alto (`battle.css` `.deploy-card`), 10 en una fila desde 700 px | **Icono** (cara o medio cuerpo), 2 filas de 5, coste abajo y barra de recarga |
| Tamaño de los personajes | Alto del cuerpo de 14 a 40 unidades según la vida (`game/animation.ts`); ancho de 12 a 30 (`data/cats.ts`). El mayor mide **≈ 2,2 veces** el Gato Básico | Gigantes de **4–6 veces** el soldado básico, más altos que la torre |
| Largo del campo | `LANE_LENGTH = 400` en todas las etapas; caben **≈ 25 Gatos Básicos** de punta a punta | Campo de 2–4 pantallas; caben 60–100 soldados |
| Cámara | **No hay**: todo el carril cabe siempre en pantalla (`getLaneScreenX`), sin desplazar ni hacer zoom | Arrastrar para moverse, pellizcar para acercar o alejar |
| Escala | Una sola escala para todo (`getBattleVisualScale`) | La cámara decide la escala; las unidades conservan su tamaño relativo |

**Consecuencia**: como todo el carril tiene que caber, los personajes no pueden crecer sin llenar el campo, y la barra de personajes enteros roba altura. Por eso la batalla se ve pequeña en el teléfono a pesar de las specs 045, 076 y 081.

## 2. Qué hacen los referentes del género

| Juego | Idea útil |
|---|---|
| Juegos de defensa por carriles con gatos (como el de la captura) | Arrastrar para recorrer el campo, pellizcar para zoom, iconos de cara en dos filas |
| Stick War: Legacy | Cámara libre por el campo y **minimapa** arriba con la posición de cada ejército; gigantes como unidad especial |
| Age of War / Cartoon Wars | Campo más largo que la pantalla; la cámara sigue al frente de combate |
| Kingdom Rush | Pellizcar para zoom con límites y vuelta suave al encuadre |
| Clash Royale | Cartas solo con la cara del personaje, coste en una gota abajo: se reconocen de un vistazo y ocupan poco |

## 3. Propuesta

### A. Fichas de icono (poco trabajo)
- Usar la **cara** que ya calculamos para las cápsulas (`UnitPortrait face`, commit 0646a22a) en lugar del personaje entero.
- Ficha cuadrada de **52–60 px**, coste abajo y la recarga como barra que se llena en el borde inferior.
- En el teléfono tumbado, 2 filas de 5 en el centro, con el cañón a la izquierda y la energía a la derecha. Así el campo gana ~20 px de alto, o la barra se queda en una fila más baja.
- La pulsación larga sigue abriendo la información (spec 076).

### B. Cámara con zoom (núcleo de la mejora)
- Toda la escena de batalla dentro de un contenedor «mundo» que se **mueve y escala**. Solo cambia lo que se dibuja: el motor no se toca.
- **Zoom** entre «todo el campo» (el encuadre actual) y **×2**, con pellizco en el teléfono y rueda o botones +/– en el ordenador.
- **Arrastrar** el campo para moverse; al soltar, la cámara vuelve sola a **seguir el frente** (la unidad propia más adelantada) tras unos segundos.
- **Minimapa** fino bajo el marcador: carril, las dos bases, puntos de colores por cada unidad y el recuadro de lo que se ve. Tocarlo centra la cámara ahí.
- Zoom inicial ×1,4 en el teléfono: los gatos se ven el doble de grandes que hoy sin cambiar nada más.
- Con «Reducir movimiento» (spec 082), la cámara salta en vez de deslizarse.
- Todo por `useTick` y refs, sin renders de React por fotograma (Constitución § VI).

### C. Tamaños de verdad (gigantes)
- Campo nuevo de **presentación** `size: 'S' | 'M' | 'L' | 'XL' | 'Jefe'` (multiplica el dibujo ×0,9 · ×1 · ×1,5 · ×2,2 · ×4,5). No cambia la colisión ni el daño.
- Los gigantes se dibujan detrás de los pequeños y su barra de vida va sobre la cabeza.
- Jefes por fases (spec 071) y enemigos de evento como primeros gigantes; unos pocos gatos raros o legendarios como gigantes propios.
- Requiere ver una hoja de tamaños antes de integrarla, como con las otras hojas de arte.

### D. Campos más largos (opcional, después)
- El motor ya admite `laneLength` por etapa. Con cámara, algunas etapas pueden medir 600–900.
- **Cambia el equilibrio**: los enemigos tardan más en llegar y la energía rinde más. Hay que reajustar por simulación, como en la spec 051. Por eso va aparte y al final.

## 4. Orden recomendado

1. **Maqueta** HTML en `docs/design/` con la barra de iconos, el minimapa y dos niveles de zoom (lejos y cerca), con un gigante, para aprobarla antes de programar.
2. **Spec A + B**: iconos y cámara. Es lo que más se nota y no toca ni el equilibrio ni los datos.
3. **Spec C**: tamaños, con su hoja de arte.
4. **Spec D**: campos largos, con reajuste por simulación.

## 5. Riesgos

- **Gestos**: arrastrar el campo no debe disparar despliegues. La barra queda fuera del lienzo, así que no chocan.
- **Rendimiento**: con zoom se dibuja lo mismo, y fuera de pantalla se puede recortar (`cullable`). Hay que vigilarlo en el teléfono.
- **Pruebas**: hay pruebas de `layout.ts` que suponen que todo el carril está en pantalla. La cámara debe ir en un módulo puro nuevo con sus propias pruebas.
