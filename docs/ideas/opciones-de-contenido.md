# Opciones de contenido: misiones, mundos y dinámicas

Fecha: 2026-12-05. Es una investigación, no una spec. Cada opción que se elija pasa después por `specs/` y, si lleva arte nuevo, por una hoja aprobada.

## Qué tenemos ya

- **Combate en carril** con:
  - 12 habilidades (Fortalecer, Esquivar, Retroceso, Killer, Escudo…) y 4 efectos (Congelar, Ralentizar, Debilitar, Maldecir).
  - Refuerzos que llegan cuando la base enemiga baja de cierta vida, un límite de enemigos en pantalla y el modo «Brote Zombi».
  - Cañón con cabezas y objetos de batalla.
- **Progreso:**
  - Capítulos 1 a 3 en el Mundo Felino, con primavera, otoño e invierno.
  - Tesoros y sus sets, talentos, Cápsula, Gamatoto, Cuerpo Ototo, misiones diarias y rango.
- **Calendario:** eventos semanales, mensuales y anuales, rebajas de energía y 6 etapas especiales.
- **Jugadores del dispositivo** (spec 065): hasta 4 jugadores en el mismo teléfono, cada uno con su partida.

Lo que más falta es **variedad de reglas**: hoy todas las etapas se juegan igual y solo cambia qué enemigos salen y cuánta vida tienen.

## Qué hacen los juegos del género (solo la mecánica; nombres y arte, siempre propios)

| Dinámica | Dónde aparece | Qué aporta |
|---|---|---|
| Etapas con **restricciones** (solo cierta rareza, máx. N unidades, sin cañón) | Defensas por carril y torres (retos «heroicos»/«de hierro») | Obliga a usar gatos que no se usan nunca |
| **Torre de pisos** sin energía, con premio cada 5 pisos | Muchos gacha de defensa | Meta larga, rejugable, sin arte nuevo |
| **Supervivencia infinita** con puntuación | Defensa de torres, zombis vs plantas | Partidas cortas, récord personal |
| **Modificadores de riesgo** acumulables: más riesgo, más puntos | Contratos semanales en defensas tácticas | Rejugar la misma etapa con otra dificultad |
| **Roguelite**: recorrido de etapas eligiendo mejoras entre ellas | Defensas tácticas modernas | Cada partida es distinta |
| **Cinta transportadora**: las unidades llegan al azar, sin energía | Minijuegos de defensa de jardín | Ritmo distinto y nada de gestión de energía |
| **Puzle**: equipo fijo, una sola oleada, gana el plan exacto | Minijuegos y retos diarios | Etapas cortas de ingenio |
| **Estrellas / coronas**: la misma etapa a ★2 y ★3 | Defensas por carril | Triplica el contenido existente |
| **Jefe por fases** (escudo, invoca, se enfurece) | Casi todos | Momentos memorables |
| **Tablero o ruleta del evento** con fichas que se ganan jugando | Gacha de temporada | Meta ligera de recompensas |
| **Bonus por días seguidos** | Casi todos | Volver cada día |

## Opciones para este juego, de menos a más esfuerzo

### A · Solo datos e interfaz (sin tocar el motor ni dibujar)

1. **Estrellas de dificultad (★2 y ★3)** para los capítulos 1 a 3.
   - Es la misma etapa con enemigos ×1,3 / ×1,6 y un tesoro o una insignia por estrella.
   - En el Mundo Felino, cada parada muestra sus estrellas.
   - Triplica las etapas sin arte nuevo. Se afina con la simulación de la 051.
2. **Torre Felina**: 30 pisos que no cuestan energía, con enemigos ya existentes de dificultad creciente.
   - Hay premio cada 5 pisos.
   - Encaja como una isla más en el mar del Mundo Felino.
3. **Bonus de entrada diaria y logros**.
   - 7 días seguidos dan premios crecientes (el 7.º, créditos de Cápsula).
   - Logros permanentes («Gana 100 etapas», «Evoluciona 10 gatos») con los contadores de misiones.
4. **Capítulo 4: Verano**.
   - Completa las estaciones del Mundo Felino: el verano solo pide una paleta.
   - Exige subir el tope de nivel a 50 y volver a afinar con simulación (a ×1,9 el jefe ya no cae a nivel 40).

### B · Reglas de etapa (un cambio pequeño y bien probado en el motor)

5. **Retos con reglas**: un campo `rules` opcional en `Level`. Las reglas se combinan:
   - Solo rareza X / solo N gatos / coste máximo / cada gato una vez.
   - Sin cañón / base frágil (vida 1) / energía triple / sin regeneración.
   - Límite de tiempo (gana antes de 120 s).
   - Enemigos más rápidos o con más vida.

   Es lo que más variedad da por esfuerzo: alimenta las opciones 6 a 8 y los eventos de la 062.
6. **Reto del día**: cada día, una etapa conocida con 1–2 reglas sorteadas y un premio pequeño, elegidos por el calendario (`calendar.ts`).
7. **Arena de puntuación semanal**: eliges modificadores (más riesgo, más multiplicador) y queda tu récord.
   - Se aprovecha la spec 065: un **ranking local entre los jugadores del dispositivo** (familia y amigos).
8. **Supervivencia**: oleadas sin fin, que se endurecen poco a poco.
   - La puntuación es el tiempo o las oleadas aguantadas.
   - Hay récord por jugador.
9. **Jefes por fases**: con lo que ya hay (refuerzos por vida, escudo, inmunidades) y una regla nueva de «enfurecerse», el jefe cambia al 50 % y al 25 % de vida.

### C · Modos y minijuegos nuevos (más interfaz o más motor)

10. **Expedición roguelite**: un recorrido de 8 etapas con el equipo fijo.
    - Entre etapas se elige 1 de 3 «bendiciones», que reutilizan habilidades y efectos (p. ej. «tus gatos ralentizan», «+20 % energía»).
    - Si pierdes, el recorrido termina.
    - Es el modo más rejugable. Necesita las reglas de la opción 5.
11. **Cinta transportadora**: sin energía, los gatos llegan a una cinta al azar y se colocan al tocarlos.
    - Es un minijuego del evento. Cambia la forma de desplegar, no el combate.
12. **Puzles felinos**: equipo y orden fijos y una oleada exacta.
    - 20 puzles cortos con 1–3 estrellas según la vida de base que quede.
13. **Tablero del evento**: las victorias dan dados y se avanza por un tablero con casillas de premio.
    - Es solo interfaz y calendario.
    - También podría ser una ruleta diaria con fichas de misiones.

### D · Mundos con arte nuevo (requieren hoja aprobada)

14. **Archipiélago de Verano / Más allá del mar**: una saga nueva con 4–6 enemigos propios (cangrejos, gaviotas, piratas felinos) y lugares nuevos en el mapa.
15. **Eventos temáticos con enemigo propio**: Halloween, Navidad o Primavera, con un enemigo y un fondo cada uno.

## Recomendación

1. **Retos con reglas (5)** primero: es la base que hace variado todo lo demás, y el Reto del día (6) sale casi gratis.
2. **Estrellas de dificultad (1)** y la **Torre Felina (2)**: mucho contenido rejugable sin arte nuevo.
3. **Arena de puntuación (7)** o **Supervivencia (8)**, con ranking entre los jugadores del dispositivo.
4. **Capítulo 4: Verano (4)** cuando se quiera subir el tope de nivel.
5. **Expedición roguelite (10)** como gran modo siguiente. Los minijuegos (11–13) y el arte nuevo (14–15), después.
