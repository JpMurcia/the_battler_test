# Implementation Plan: Sistema de diseño y plantilla de temas

**Branch**: `046-design-system-y-plantilla-temas` | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

## Summary

Capa `src/theme/` con tres presets tipados, aplicación de variables `--ui-*` en la raíz, proveedor con previsualización, marca centralizada y selector en Ajustes. Las pantallas actuales cambian a través de alias `--bc-*` → `--ui-*`, sin reescribirlas. Decisiones en [research.md](./research.md); contratos en [data-model.md](./data-model.md).

## Technical Context

**Stack**: TypeScript ~6.0, React 19, Zustand, Dexie, Vitest. Dependencias nuevas: ninguna.

**Storage**: campo opcional en `settings`; sin migración.

**Testing**: presets completos y contraste, `applyTheme`, proveedor (previsualizar, aplicar, revertir), persistencia, selector, marca y política de tokens ampliada. Verificación visual con [quickstart.md](./quickstart.md).

**Constraints**: `src/engine/` intacto; cero re-renders por tick (§ VI); el tema cambia variables CSS y solo re-renderiza a los consumidores del contexto.

## Constitution Check

| Principio | Evaluación | Estado |
|---|---|---|
| § I, § II | Reglas y progresión sin cambios | ✅ |
| § III | Animaciones sin cambios | ✅ |
| § IV | Los temas y la marca son presentación, fuera de `src/engine/` y del balance | ✅ |
| § V | Dexie, escritura inmediata al aplicar, sin backend | ✅ |
| § VI | Sin trabajo por fotograma; Pixi no cambia | ✅ |
| § VII | Sin dependencias; alias en vez de reescritura. La segunda marca se justifica por FR-010, es la prueba de que la plantilla funciona | ✅ |

## Source Code

```text
src/theme/
├── types.ts              # NUEVO
├── presets/{citadelGold,skyAnime,comicBattle,index}.ts  # NUEVO
├── applyTheme.ts         # NUEVO
├── contrast.ts           # NUEVO
├── ThemeContext.tsx      # NUEVO
└── brandConfig.ts        # NUEVO
src/theme.css             # MOD: alias
src/main.tsx, src/App.tsx, index.html          # MOD
src/state/useMetaStore.ts, src/db/index.ts     # MOD: themeId opcional
src/screens/SettingsScreen.tsx                 # MOD: selector
src/screens/{Title,Hub,Gacha,Team,Upgrade,CatGuide}Screen.tsx, {Gamatoto,OtotoCorps}Panel.tsx, shared/*  # MOD: marca
src/i18n/translations.ts                       # MOD: título y moneda de la marca
docs/art/art-bible.md, README.md               # MOD
tests/unit/theme/*, SettingsScreen, db, useMetaStore  # NUEVO/AMPLIADO
```

## Riesgos

- **Legibilidad en temas claros**: los fondos con lavados y los estilos que asumen oscuro pueden fallar; tests de contraste y revisión de todas las pantallas en los 3 temas.
- **Estados que dependían del resplandor**: revisión específica de nodos, pestañas y orbes (FR-009).
- **Literales de marca escondidos**: test de búsqueda (research 9).
