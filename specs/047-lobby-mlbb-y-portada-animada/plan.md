# Implementation Plan: Lobby y portada animada

**Branch**: `047-lobby-mlbb-y-portada-animada` | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)

## Summary

`HubScreen` conserva la pila de paneles y delega la maquetación en componentes de `src/screens/lobby/`. Portada y lobby comparten una escena Pixi decorativa (`src/game/lobby/`), cargada de forma diferida, bajo la interfaz DOM. Preferencias opcionales en `settings`. Decisiones en [research.md](./research.md); contratos en [data-model.md](./data-model.md).

## Technical Context

**Stack**: TypeScript ~6.0, React 19, PixiJS 8 / @pixi/react 8, Zustand, Dexie, Vitest. Dependencias nuevas: ninguna.

**Storage**: campo opcional `lobby` en `settings`; sin migración ni índice nuevo.

**Testing**: Vitest con la escena simulada; funciones puras de pose, saga, tiempo y preferencias con pruebas propias; Playwright y [quickstart.md](./quickstart.md) para lo visual y SC-003 a SC-006.

**Constraints**: `src/engine/` intacto; § VI (`useTick` + refs); solo `--ui-*` y marca; `BattleStage` no cambia.

## Constitution Check

| Principio | Evaluación | Estado |
|---|---|---|
| § I, § II | Combate y desbloqueo sin cambios; la saga solo filtra el mapa | ✅ |
| § III | Reutiliza reposo y ataque existentes; movimiento reducido | ✅ |
| § IV | Sin datos de balance | ✅ |
| § V | Dexie, escritura inmediata, sin backend | ✅ |
| § VI | Cero re-renders por tick; cuentas atrás de 1 s en componentes hoja | ✅ |
| § VII | Una escena para dos pantallas; sin biblioteca de animación ni editor de fondos | ✅ |

## Source Code

```text
src/game/lobby/
├── LobbyStage.tsx           # NUEVO: Application, ticker, capas
├── LobbyUnit.tsx            # NUEVO: héroe, elenco y patrulla
├── canRenderStage.ts        # NUEVO
├── LobbyBackdrop.tsx        # NUEVO: capas y partículas
├── poses.ts                 # NUEVO: parallax, respiración, saludo (puro)
└── backdrops.ts             # NUEVO: catálogo de fondos (puro)
src/game/graphics/unitFactory.ts   # MOD: caché por renderer
src/screens/lobby/{TopBar,QuickRail,StageControls,FormationDrawer,Dock,BattleCta,PrepPanel,LobbySettingsPanel}.tsx  # NUEVO
src/screens/lobby/{sagas,lobbyPreferences,rankProgress,useLobby,drawerMemory}.ts, UiIcon.tsx   # NUEVO
src/screens/shared/{LazyStage,UnitPortrait,RotatePrompt,formatDuration,useNow}   # NUEVO
src/screens/{Hub,Title,LevelSelect}Screen.tsx  # MOD
src/state/useMetaStore.ts, src/db/index.ts     # MOD: lobby opcional
src/types/screen.ts                            # MOD: PanelId Prep, LobbySettings
public/ui/*.svg                                # NUEVO: iconos
src/App.tsx, src/index.css, index.html         # MOD: aviso de giro solo en batalla
src/screens/lobby/lobby.css                    # NUEVO
src/i18n/translations.ts, README.md            # MOD
tests/unit/lobby/*, HubScreen, TitleScreen, AppFlow, LevelSelectScreen, unitFactory, db  # NUEVO/AMPLIADO
```

## Riesgos

- **Caché de texturas por unidad**: es global y no distingue el renderer que la creó; con dos escenas puede quedar vacía al destruirse la primera. Se corrige antes de montar el lobby (research 3).
- **Contextos WebGL**: los móviles admiten pocos. Una sola escena a la vez y destrucción al salir; prueba de 20 ciclos.
- **Batería**: límite de 2 de densidad y parada total con panel abierto o pestaña oculta.
- **Paneles en vertical**: nunca se han mostrado así; barrido completo antes de retirar el aviso.
- **Pruebas que fijan nombres**: se listan en research 9; ninguna otra se toca.
