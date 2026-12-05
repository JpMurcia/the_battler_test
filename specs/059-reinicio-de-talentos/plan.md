# Plan: 059 — Reinicio de talentos

## Decisiones

1. **Reembolso completo y gratis.** Los talentos solo cuestan NP y el reinicio devuelve exactamente lo gastado, así que no se puede ganar nada reiniciando. Un coste solo añadiría castigo. Si hace falta, `TALENT_RESPEC_REFUND_RATE` lo baja (redondeo hacia abajo).
2. **Por gato, todo a la vez.** Una sola acción y una sola confirmación. Reiniciar por pista se deja fuera: con reembolso completo, reinvertir el resto cuesta lo mismo.
3. **Persistencia.** `db.transaction('rw', ownedCats, playerProfile)` con `put` de la fila sin `talents` y `update` de `npCurrency`. El store se actualiza antes, igual que las acciones `invest*` de la `036`.
4. **UI.** En `TalentsSection`, debajo de la lista, botón secundario que abre un `PanelOverlay compact`, como la carga de copia de la `058`.
