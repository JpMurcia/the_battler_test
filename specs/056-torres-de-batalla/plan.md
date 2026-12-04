# Plan: Torres de batalla cartoon

**Spec**: [spec.md](spec.md) · **Fecha**: 2026-12-04

## Enfoque

Las bases se dibujan como los gatos de `specs/050`: piezas SVG con el mismo kit (`catKit.ts`: `shape`, `ink`, `fill` y contorno `LINE` de grosor 9), rasterizadas a textura una sola vez. Así el contorno coincide con el de las unidades (FR-001) y la misma pieza SVG sirve para la hoja de diseño (FR-012). Lo que cambia por fotograma (carga del cañón, humo, escudo, barra de vida) se dibuja con `Graphics` por ref en `useTick`, como hoy.

## Piezas

Lienzo de 230×350, que es 5 veces el tamaño en el mundo (46×70), con el suelo en y = 350. Las bases miran a la derecha y la enemiga se dibuja en espejo.

| Pieza | Contenido | Cambia |
|---|---|---|
| `body` | Plataforma, torre con sombra lateral plana, tejado, ventana y orejas (aliada) o púas (enemiga) | Nunca |
| `cracks1`, `cracks2` | Grietas en tinta sobre la torre | Visibles bajo 2/3 y bajo 1/3 de vida |
| `cannon` | Cañón lateral con soporte; pivote en el soporte para el retroceso | Retroceso al disparar |
| Indicador de carga (`Graphics`) | Arco o anillo en la boca del cañón aliado: hueco al vaciarse y color de información del equipo al estar listo | Con la recarga |
| Fogonazo (`Graphics`) | Estrella plana delante de la boca, menos de 0,4 s | Al disparar |
| Humo (`Graphics`) | 3 bocanadas grises que suben en bucle | Bajo 1/3, sin «reducir movimiento» |
| Escudo (`Graphics`) | Cúpula translúcida con borde de información | Con `bossBarrierActive` |
| Barra de vida (`Graphics`) | Pista oscura y relleno plano del color de equipo | Cuando cambia la fracción |

## Archivos

| Archivo | Qué hace |
|---|---|
| `src/game/bases/baseArt.ts` | SVG de cada pieza y rol, y geometría (boca del cañón, pivote, centro del escudo). Sin Pixi, se puede probar. |
| `src/game/bases/baseState.ts` | Funciones puras: etapa de daño según la fracción, fracción de carga, pose de golpe (temblor y destello con tope de 3 por segundo), retroceso y bocanadas de humo según el reloj. |
| `src/game/bases/baseTextures.ts` | Rasteriza las piezas a texturas (mismo método que `catTextures.ts`) y las guarda en caché por rol. |
| `src/game/BaseTower.tsx` | Monta los sprites y los `Graphics` y lo anima todo en `useTick` por refs. |
| `src/game/graphics/baseTower.ts` | Se queda con la geometría compartida (`getHpFraction`, la barra) y pierde el dibujo neón. |
| `docs/design/base-towers-sheet.html` | Hoja de aprobación: las dos bases intactas, dañadas y en estado crítico, el cañón cargando y listo, el fogonazo, el escudo, el tamaño real de batalla y la versión en gris. |

## Lectura del estado (sin tocar `src/engine/`)

- **Daño:** la vida de cada base baja entre ticks → temblor y destello, con un tope de 3 destellos por segundo (`specs/044`).
- **Carga:** `specialCannon.rechargeRemaining / rechargeDurationSeconds`.
- **Disparo:** `rechargeRemaining` pasa de ≤ 0 a > 0.
- **Reinicio:** si `elapsedSeconds` retrocede, la base vuelve a estar intacta (mismo criterio que `BattleField`).
- **Pausa:** el reloj de la base no avanza.

## Pruebas

- `baseArt`: cada pieza es SVG válido y lleva el contorno `LINE`, sin `linearGradient` ni `filter` (SC-001). La aliada tiene orejas y la enemiga púas.
- `baseState`: umbrales de daño, fracción de carga, tope de destellos, temblor nulo con «reducir movimiento», retroceso por debajo de 0,4 s y humo solo bajo 1/3.
- Se actualizan las pruebas actuales de `baseTower.test.ts` que dibujaban la torreta.

## Constitución

Sin excepciones: no hay renders de React por tick (§ VI), no cambian el motor ni los datos (§ IV, § VI), y la base mantiene animación y forma propia (§ III).
