# Feature Specification: Reinicio de talentos

**Feature Branch**: `master`
**Created**: 2026-12-04
**Status**: Implementada (2026-12-04)
**Input**: README «Qué falta», punto 5 (respec de talentos, diferido por la `036`): «Respec de talentos»

El motor no cambia. Dexie no cambia: `ownedCats.talents` ya es opcional.

## Problema de partida

En la `036`, el debuff de Resistencia y el rasgo del Orbe quedan fijos al invertir el primer punto (FR-004). Si el jugador se equivoca o cambia de equipo, no puede corregirlo nunca.

## Historia

### US1 — Reiniciar los talentos de un gato (P1)

1. **Dado** un gato elegible con puntos invertidos, **cuando** abre Mejorar › Talentos, **entonces** ve «Reiniciar talentos».
2. **Cuando** lo pulsa, **entonces** ve cuántos NP recuperará y un aviso de que se borran todos los puntos del gato.
3. **Cuando** confirma, **entonces** recupera todos los NP gastados en ese gato, sus talentos vuelven a 0 y puede elegir otro debuff y otro rasgo.
4. **Dado** un gato sin puntos, el botón está desactivado.

## Requisitos

- **FR-001**: El reinicio es por gato y abarca las cuatro pistas (resistencia, HP, daño y orbe).
- **FR-002**: Devuelve el 100 % de los NP gastados: `Σ getTalentPointCost(i)` para `i < puntos` en cada pista. No tiene coste. El porcentaje vive en una constante (`TALENT_RESPEC_REFUND_RATE`) por si el balance lo pide.
- **FR-003**: Siempre pide confirmación con la cantidad exacta a recuperar.
- **FR-004**: NP y talentos se guardan juntos; tras recargar, el gato sigue sin talentos y el NP devuelto sigue ahí.
- **FR-005**: Textos en los cuatro idiomas; la confirmación usa `PanelOverlay`.
- **FR-006**: Pruebas, tipos y lint en verde; `src/engine` sin cambios.

## Fuera de alcance

- Reiniciar una sola pista.
- Un objeto o moneda especial para reiniciar.

## Dónde está cada cosa

| Pieza | Archivo |
|---|---|
| Cálculo del reembolso | `src/data/talents.ts` (`getTalentRefund`) |
| Acción del store | `src/state/useMetaStore.ts` (`resetTalents`) |
| Botón y confirmación | `src/screens/heroes/TalentsSection.tsx` |
