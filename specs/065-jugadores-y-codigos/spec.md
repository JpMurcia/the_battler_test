# Spec 065 — Inicio de sesión (jugadores del dispositivo) y canje de códigos

Mockup aprobado: `docs/design/login-codes-mockup.html` (2026-12-05, «Aprobado, intégralo»).

## Historias

- **US1 — Crear jugador.** La primera vez, la portada pide nombre (2–16 letras) y avatar. **Entonces** «Empezar» entra al lobby. Una partida anterior pasa a ser ese primer jugador sin perder nada.
- **US2 — Volver y cambiar de jugador.** La portada saluda al jugador actual («Continuar») y «Cambiar» lista los jugadores del dispositivo (hasta 4), cada uno con su propia partida. Elegir otro recarga el juego con su partida; «Nuevo jugador» crea otra vacía.
- **US3 — Canjear código.** Desde Ajustes y desde el Perfil se escribe un código. **Entonces** el jugador recibe Monedas, NP, créditos de Cápsula u objetos de batalla. Cada código se canjea una vez por jugador; los mensajes distinguen no válido, ya canjeado y caducado.
- **US4 — Nombre en el Perfil.** El Perfil muestra el nombre y deja cambiarlo.

## Requisitos

- **FR-001**: Sin servidor ni contraseña (Constitución § V). La lista de jugadores y el actual van en `localStorage`, porque hay que saber qué base abrir antes de abrirla. El progreso de cada jugador sigue en Dexie, en su propia base: el primero usa `BattleCatsDB` (la de siempre) y los demás `BattleCatsDB-<id>`. Ninguna migración cambia.
- **FR-002**: Los códigos se guardan como SHA-256 de `battle-cats-web:<CÓDIGO>`, nunca en claro. Se normalizan a mayúsculas sin espacios ni guiones. Los canjeados se guardan por jugador en `playerProfile.redeemedCodeIds` (campo opcional, sin migración).
- **FR-003**: La copia de seguridad (058) sigue funcionando por jugador.
- **FR-004**: Textos en los cuatro idiomas; la interfaz usa tokens `--ui-*` y `--bc-*`.

## Códigos iniciales (solo para el desarrollador)

| Código | Premio | Caduca |
|---|---|---|
| `BIENVENIDA` | 1.000 Monedas, 150 créditos de Cápsula | — |
| `GATOS2026` | 5.000 Monedas, 30 NP, 150 créditos, 2 Aceleración de Velocidad | 1-1-2027 |
| `MUNDOFELINO` | 2.000 Monedas, 3 Radar de Tesoro | — |
| `NAVIDAD2025` | 3.000 Monedas | 7-1-2026 (ya caducado) |

Para añadir uno: `printf 'battle-cats-web:CODIGO' | sha256sum` y una entrada en `src/data/redeemCodes.ts`.
