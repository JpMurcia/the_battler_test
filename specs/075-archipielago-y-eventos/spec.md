# Spec 075 — Archipiélago de Verano y enemigos de evento

Origen: `docs/ideas/opciones-de-contenido.md`, opciones 14 y 15. Arte aprobado en `docs/design/archipelago-enemies-sheet.html` (2026-12-05).

## Historias

- **US1 — Más allá del mar.** Ganar el jefe del Capítulo 4 abre el Archipiélago de Verano: 32 etapas en 4 lugares del Mundo Felino (Faro Concha, Cala Espuma, Dunas Salinas y Bahía del Ancla). Tiene 32 tesoros con su set, saga en el lobby, paleta de verano y estrellas ★2/★3 (067).
- **US2 — Enemigos del mar.** Cinco enemigos y un jefe propios: Cangrejo Tenaza (muro), Gaviota Ladrona (voladora rápida que esquiva), Pulpo Tintero (flotante a distancia, su tinta ralentiza), Erizo Coral (lento, sus púas paran los primeros golpes), Rata Corsaria (se enfurece a media vida) y el Capitán Ancla (jefe: golpe en área con retroceso y las fases de la 071).
- **US3 — Enemigos de evento.** La Noche de Faroles trae al Calabazón (al caer deja una Calabacita), el Festival de Primavera al Abejorro Polen (debilita) y un evento nuevo de Navidad, la Nieve de Cascabel (20–26 de diciembre), al Muñeco Escarcha (congela a distancia).
- **US4 — Lugares nuevos.** El faro y el barco de la hoja son los monumentos del primer y el último lugar.

## Requisitos

- **FR-001**: Sin cambios en el motor: las habilidades y efectos son los que ya existen. Las púas del Erizo son un Escudo (no hay daño de vuelta en el motor).
- **FR-002**: Los dibujos van por piezas en `src/game/cats/enemiesSea.ts`, mirando hacia los gatos como el resto, con gestos, encuadre, presentación y diseño de respaldo.
- **FR-003**: Afinado con la simulación de la 051: el equipo de referencia gana las etapas 1–31 a nivel 40 y el jefe a nivel 50; a nivel 40 el jefe no cae. Las etapas de evento se siguen ganando con el equipo de mitad del Capítulo 1. Arco ×1,7: los enemigos del mar ya son más fuertes que los del Capítulo 1.
- **FR-004**: Textos en los cuatro idiomas.
