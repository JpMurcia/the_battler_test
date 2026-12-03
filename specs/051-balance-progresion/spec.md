# Feature Specification: Balance de la progresión

**Feature Branch**: `051-balance-progresion`

**Created**: 2026-12-03

**Status**: Implementada (2026-12-03)

**Input**: «La de balance»: corregir los límites de progresión que la ficha de la `048` dejó a la vista (el nivel no mejora nada en combate, las formas Verdaderas no se alcanzan y los talentos no se pueden usar). Los números 049 y 050 están reservados (gacha/mapa/HUD y reemplazo de héroes).

## Punto de partida medido (2026-12-03)

Leído de los datos del juego, sin jugar partidas.

| # | Hallazgo | Dato |
|---|---|---|
| 1 | Subir de nivel no cambia el combate | Solo cuentan la forma y los talentos; el `+N` del gacha tampoco aporta nada |
| 2 | Formas Verdaderas inalcanzables | 12 de 12 piden nivel 30; el tope es 10, o 20 tras el Arco 2 |
| 3 | Talentos inalcanzables | Piden forma Verdadera y rareza Megarraro o Legendario; las 3 unidades de esas rarezas no tienen formas |
| 4 | Subir a 30 es caro | 4.500 monedas hasta 10, 19.000 hasta 20 y 43.500 hasta 30. Una victoria en cada etapa del Capítulo 1 da unas 13.700 sin bonos |
| 5 | Una unidad no se puede desplegar en parte del juego | Gato Coloso cuesta 130; con su descuento, 104 en el Arco 1 (máximo 100), 130 en el Arco 2 (máximo 120) y 130 en el evento medido (máximo 100) |
| 6 | Valores fuera de rango | De 46 aliados, medianas de 2,4 de vida y 0,2 de daño por segundo por punto de coste. Garrochista: 25 de vida (10,4 veces). Gato semilla a distancia y Veterano: 1,11 de daño (5,4 veces) |
| 7 | Dificultad en dientes de sierra | Vida sumada de la oleada: 7.800 en la etapa 28, 1.200 en la 34, 10.500 en la 40, 250 en la 46 y 118.000 en la 48 |

No se ha medido qué etapas se ganan realmente: es la primera tarea de esta spec (US4).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Subir de nivel se nota (Priority: P1)

Como jugador, al subir un nivel veo crecer la vida y el daño del personaje, y en batalla pega y aguanta más.

**Why this priority**: hoy se gastan monedas sin beneficio en combate; es el núcleo de la progresión.

**Independent Test**: desplegar el mismo personaje a nivel 1 y a nivel 10 y comparar vida y daño con lo que muestra la ficha.

**Acceptance Scenarios**:

1. **Given** un personaje a nivel 1 sin `+`, **When** se despliega, **Then** tiene exactamente la vida y el daño de hoy.
2. **Given** el mismo a nivel 10, **When** se despliega, **Then** tiene 1,45 veces la vida y el daño de nivel 1, y la ficha muestra esas mismas cifras.
3. **Given** un personaje con nivel `10+2`, **When** se calcula, **Then** cuenta como nivel efectivo 12.
4. **Given** la pantalla Mejorar, **When** la abro, **Then** veo vida y daño actuales y los del nivel siguiente, y ya no aparece la nota de que el nivel no los cambia.
5. **Given** un enemigo que comparte catálogo con un aliado, **When** aparece en una oleada, **Then** el nivel del jugador no lo altera.

### User Story 2 - Llegar a la forma Verdadera (Priority: P1)

Como jugador que completa el Capítulo 1, puedo subir hasta nivel 30 y despertar la forma Verdadera con un esfuerzo razonable.

**Why this priority**: 12 formas con relato y aspecto propios no se pueden ver.

**Independent Test**: con el Capítulo 1 completado, subir un personaje hasta 30 y despertar su forma Verdadera.

**Acceptance Scenarios**:

1. **Given** una cuenta nueva, **Then** el tope es 10; **Given** el Arco 2 completado, **Then** es 20; **Given** el Capítulo 1 completado, **Then** es 30, aunque el Capítulo 1 se complete antes que el Arco 2.
2. **Given** un personaje de nivel 10 o superior, **When** sube, **Then** el nivel siguiente cuesta 1.000 monedas, y ningún nivel cuesta más que hoy.
3. **Given** nivel 30 y forma Evolucionada, **When** pulso Evolucionar, **Then** despierta la Verdadera.
4. **Given** un personaje por encima del tope, **Then** conserva su nivel y sus formas.
5. **Given** el tope alcanzado, **When** abro Mejorar, **Then** se explica qué arco lo amplía.

### User Story 3 - Usar los talentos (Priority: P2)

Como jugador con un Megarraro o Legendario, puedo despertar sus formas y gastar Esencia en talentos.

**Why this priority**: sistema entero construido y sin acceso; depende de US2.

**Independent Test**: llevar una unidad Megarrara a forma Verdadera e invertir un punto de talento.

**Acceptance Scenarios**:

1. **Given** las 3 unidades Megarraras y Legendarias, **Then** tienen forma Evolucionada (nivel 10) y Verdadera (nivel 30), con su relato.
2. **Given** una de ellas en forma Verdadera y con Esencia, **When** invierto un punto, **Then** se descuenta y su efecto se aplica en combate.
3. **Given** una partida previa con esas unidades, **Then** siguen en forma Base sin perder nada.
4. **Given** la galería, **Then** la forma sin despertar no revela su relato ni sus cifras.

### User Story 4 - Dificultad sin vacíos ni muros (Priority: P2)

Como jugador, cada tramo del Capítulo 1 es algo más exigente que el anterior y ningún jefe exige trampas.

**Why this priority**: subir estadísticas facilita el juego entero; sin medirlo, US1 podría romper la campaña.

**Independent Test**: simular las 48 etapas con un equipo de referencia por tramo, antes y después, y comparar.

**Acceptance Scenarios**:

1. **Given** el informe de referencia, **Then** indica por etapa si se gana, en cuánto tiempo y con cuánta vida de base, antes y después.
2. **Given** las etapas normales de un tramo de 8, **When** se comparan, **Then** ninguna tiene una oleada con menos de la mitad de vida que la mediana del tramo anterior.
3. **Given** el equipo de referencia del tramo, **Then** gana todas sus etapas, incluidas las 8 últimas y la 48.
4. **Given** el mismo equipo a nivel 1 en el último tramo, **Then** no gana la 48.

### User Story 5 - Ninguna unidad inútil ni obligatoria (Priority: P3)

Como jugador, todas mis unidades se pueden usar en algún momento de cualquier batalla y ninguna elimina al resto.

**Why this priority**: afecta a pocas unidades, pero la galería las pone a la vista.

**Independent Test**: comparar coste efectivo con energía máxima, y rendimiento por coste frente a la mediana.

**Acceptance Scenarios**:

1. **Given** cualquier aliado y cualquier batalla, **Then** su coste efectivo no supera la energía máxima de esa batalla.
2. **Given** Garrochista, Gato semilla a distancia y Veterano, **Then** quedan dentro de los límites de FR-014.
3. **Given** Veterano, recompensa del Capítulo 1, **Then** sigue siendo mejor que sus equivalentes Básico y Recluta.

### Edge Cases

- Cuenta con niveles altos previos: gana las estadísticas nuevas sin migración y sin recomprar.
- `+N` muy alto por duplicados: el nivel efectivo se limita a 60 para el cálculo; el `+N` se muestra entero.
- Los requisitos de formas y escenas usan el nivel, sin el `+N`, como hoy.
- Multiplicadores combinados (nivel, forma, talento, combos): se multiplican una sola vez cada uno y la vida se redondea igual en ficha y batalla.
- Enemigos, invocaciones y cañón: sin cambios por nivel del jugador.
- Rango de usuario: sigue sumando niveles; con el tope 30 puede crecer más y sus recompensas no deben duplicarse.
- Ítems de evolución: ninguna unidad los exige hoy; la Tienda no debe ofrecerlos con `0/0`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Vida y daño de un aliado MUST crecer un 5 % del valor base por cada nivel efectivo por encima del 1 (nivel 10: ×1,45; 20: ×1,95; 30: ×2,45).
- **FR-002**: El nivel efectivo MUST ser nivel más `+N`, con máximo 60 para el cálculo.
- **FR-003**: Velocidad, alcance, coste, recarga e intervalo MUST NOT cambiar con el nivel.
- **FR-004**: Las cifras de la ficha, de Mejorar y de la unidad desplegada MUST salir del mismo cálculo.
- **FR-005**: Mejorar MUST mostrar vida y daño actuales y del nivel siguiente, y MUST retirar la nota actual.
- **FR-006**: El tope MUST ser 10, 20 tras el Arco 2 y 30 tras el Capítulo 1; nunca baja.
- **FR-007**: El coste de subir desde el nivel N MUST ser `100 × N`, con máximo 1.000.
- **FR-008**: El aviso de tope MUST nombrar el arco que lo amplía, si existe, en los 4 idiomas.
- **FR-009**: Las 3 unidades Megarraras y Legendarias MUST tener formas Evolucionada y Verdadera con relato propio por forma.
- **FR-010**: Los requisitos de talentos MUST seguir como están (forma Verdadera y rareza).
- **FR-011**: La Tienda MUST ofrecer ítems de evolución solo para unidades que los exijan.
- **FR-012**: MUST existir una simulación reproducible de las 48 etapas con equipos de referencia documentados, que falle si se incumplen los criterios de US4.
- **FR-013**: Los ajustes de oleadas MUST limitarse a las etapas que la simulación señale; primero se retocan datos de etapa y solo después estadísticas de enemigos.
- **FR-014**: Salvo excepción documentada con motivo, la vida por coste de un aliado MUST ser como mucho 5 veces la mediana de los aliados y su daño por segundo por coste, como mucho 4 veces.
- **FR-015**: Ningún coste efectivo MUST superar la energía máxima de una batalla existente.
- **FR-016**: Las reglas y fórmulas del motor de combate MUST NOT cambiar; todo el balance vive en datos y en el cálculo previo al despliegue.
- **FR-017**: La partida guardada MUST cargar sin migración y sin pérdida.

### Key Entities

- **Nivel efectivo**: nivel más `+N`, limitado; derivado, no se guarda.
- **Escalón de tope**: arco y nivel máximo que habilita.
- **Equipo de referencia**: unidades, niveles y formas que se suponen en un tramo de la campaña.
- **Informe de balance**: resultado por etapa y lista de valores fuera de rango, antes y después.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100 % de las subidas de nivel aumentan vida y daño, y ficha y batalla coinciden en los 46 aliados.
- **SC-002**: Las 15 unidades con forma Verdadera se pueden despertar en una cuenta que completa el Capítulo 1, y 3 pueden usar talentos.
- **SC-003**: Llevar una unidad de 1 a 30 cuesta 24.500 monedas (hoy 43.500): como mucho 35 victorias en la última etapa con los bonos permanentes al máximo.
- **SC-004**: El equipo de referencia gana las 48 etapas; a nivel 1 no gana la 48.
- **SC-005**: Ninguna etapa normal tiene una oleada con menos de la mitad de vida que la mediana del tramo anterior.
- **SC-006**: Cero unidades no desplegables y cero valores fuera de FR-014 sin motivo documentado.
- **SC-007**: Una partida guardada anterior conserva el 100 % de niveles, formas, monedas y equipo.

## Assumptions

- **Crecimiento del 5 % y tope 30**: valores propuestos, no probados en juego; la simulación puede ajustar el porcentaje entre 3 % y 8 %. Si cambia, se actualiza esta spec.
- Se mantiene el nivel 30 para la forma Verdadera y se sube el tope, en vez de bajar el requisito a 20, para que el Capítulo 1 tenga una recompensa propia.
- La simulación usa un despliegue automático sencillo: mide tendencia y muros, no la habilidad de una persona.
- Las formas nuevas usan aspecto y aura existentes; no se crea arte.
- **Fuera de alcance**: probabilidades del gacha, fuentes de Esencia, mejoras de base, misiones, tesoros y precio de los talentos. El informe puede señalarlos.

## Dependencies

- `010` (formas), `012` (tope), `024` (`+N`), `027` (Capítulo 1), `036` (talentos), `037` (Tienda) y `048` (ficha y relatos).
