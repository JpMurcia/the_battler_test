# Battle Cats Web

Vite + React 19 + TypeScript · PixiJS v8 (`@pixi/react`) · Zustand · Dexie · Vitest. Sin backend. Reglas del proyecto: `.specify/memory/constitution.md`. Toda feature no trivial pasa por `specs/` (spec → plan → tasks). Estado y specs previstas: `README.md`.

## Comandos

- `npm run dev` — servidor en :5173
- `npm run apk` — APK de Android en `apk/` (JDK 21 y SDK en `~/android-dev`)
- `npx tsc -b && npx vitest run && npm run lint` — verificación (`npm test` a secas queda en modo watch en una terminal interactiva)

## UI Redesign & Theme Template Guardrails

- NEVER modify `src/engine/` combat math or break existing Dexie migrations when doing UI/theming specs.
- All new UI styling MUST consume semantic CSS variables (`--ui-*`) from `src/theme/` (NO hardcoded neon hex colors or `Orbitron` outside legacy fallbacks). `src/theme.css` (`--bc-*`) is legacy.
- Follow Constitución § VI: zero React re-renders per 60fps tick; PixiJS lobby/showcase animations run exclusively via `useTick` + refs.
- Before marking any UI task done, ALWAYS run the verification command above.
- Consult `.claude/skills/ui-template-mlbb/SKILL.md` for layout zones, tokens, and component conventions, and `.claude/skills/pixijs-*` for all PixiJS v8 rendering.
- Approved visual reference: `docs/design/mlbb-ui-prototype.html`. Original names and art only; never copy Mobile Legends assets.
