# Implementation Plan: Galería y ficha de personajes

**Date**: 2026-12-03 | **Spec**: [spec.md](./spec.md)

## Summary

`HeroGallery` sustituye a las dos guías dentro de `LibraryPanel`; `UnitDetailPanel` se rehace como ficha a pantalla completa (portal). La escena reutiliza `LobbyStage` con un modo `showcase`. El contenido vive en `src/data/unitPresentation.ts` + `src/data/presentation/`, independiente del motor.

## Constitution Check

- `src/engine/` intacto. `SettingsRow.seenScenes?` opcional, sin migración.
- § VI: animación por `useTick` + refs; React solo cambia al pulsar.
- Colores y textos: `--ui-*`, `useBrand`, i18n en 4 idiomas. Las ilustraciones de escenas viven en `src/game/comic/` (arte, no interfaz).

## Structure

```text
src/data/unitPresentation.ts          tipos, resolución, apertura
src/data/presentation/{allies,enemies}.ts
src/data/unitRoster.ts                aliados y enemigos de oleada
src/game/comic/{ComicPanel,sceneBackdrops}.tsx
src/game/lobby/                       modo showcase, poses y aura de forma
src/screens/heroes/                   HeroGallery, HeroCard, filtros, pestañas, UpgradeView, ComicViewer, heroes.css
src/screens/shared/UnitDetailPanel    ficha
src/screens/shared/UnitPortrait       dibujo fiel del diseño por rol
```
