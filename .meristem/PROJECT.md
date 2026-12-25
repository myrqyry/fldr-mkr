<!-- meristem-template:v1 -->
# Project

## Purpose

FLDR (`folder-icon-generator`) is a fully client-side folder icon studio. Users build expressive folder icons (gradients, effects, overlays, text) and export them at high resolution. It ships as a static site — no backend — and deploys to GitHub Pages. The distinctive premise is expressive, art-directed folder icon authoring rather than plain folder shapes.

## Invariants

- `folderShape` in `src/features/shapes/shapes.ts` is canonical geometry (traced to commit `8d8fbcd9b7ed76ac3e2a0e706066925e60323fdd`). Never alter its coordinates/path mechanics. `src/features/shapes/shapes.test.ts` is the regression gate; see `FOLDER_FIX_SUMMARY.md` (historical) for why the old shear/`roundRect` approach was wrong.
- Rendering and exports must flow through `renderIcon(ctx, width, height, state, options)` in `src/core/canvas/drawing-core.ts`. Exports render natively at 256–2048px; never upscale the on-screen preview bitmap.
- Settings snapshots are immutable and must pass validation through `src/core/state/settings-schema.ts`. Never merge unvalidated JSON or mutate `getState()`/`getSettingsSnapshot()` arrays/objects in place. Continuous gestures use `beginTransaction()`/`commitTransaction()`.
- No server dependency for core client functionality. Public asset URLs must be relative/subpath-safe (GitHub Pages project subpath; Google Fonts via `./google-fonts.json` relative to `document.baseURI`).
- Preview state comes from `stateManager`; do not add separate shadow copies of settings.

## Architecture and boundaries

- Frontend: Vanilla TypeScript + Vite 7; HTML5 Canvas 2D rendering; no UI framework. GSAP for UI transitions.
- Styling: Tailwind CSS v4 plus CSS in `src/styles/`; themes via `data-theme` (`expressive` default, `workbench` also supported).
- State: `StateManager` (`src/core/state/state-manager.ts`) — immutable O(1) snapshots, copy-on-write.
- Rendering/export: `renderIcon` (`src/core/canvas/drawing-core.ts`); preview via `drawing-optimizer.ts`.
- Exports: PNG/Canvas via canvas; SVG via `src/features/export/svg-export.ts`; experimental GIF/APNG in `src/features/export/animation.ts` and batch zip via `src/features/export/batch.ts` (not wired into UI).
- No backend (static site). Host adapters: `AGENTS.md` is the sole agent-instruction file; no `CLAUDE.md`/`GEMINI.md`.

Known-good workflows / authority:
- Verification commands and conventions live in `AGENTS.md` §2.4/§3 and `README.md`; do not duplicate them here.
- See `FEATURE_IDEAS.md` for capability status (SVG export implemented; animation and batch are experimental/unwired).

## Verification

- Tests: `npx vitest run` (colocated `*.test.ts`, Vitest + jsdom); watch: `npm test`.
- Build: `npm run build` (Vite → `dist/`). Deploy workflow: `.github/workflows/deploy.yml` (`npm ci` + build on Node 22, GitHub Pages).
- Browser check for rendering/export changes when practical (preview vs export parity).
- `npm run lint` is non-functional (ESLint 9 installed without a flat `eslint.config.js`) — report, don't silently work around.
- No dedicated typecheck script; `npx tsc --noEmit` has pre-existing errors in unmodified modules — not a clean gate.

## Open structural uncertainty

- Several repos artifacts carry historical/unverified state and are not reconciled to current behavior:
  - `repomix-output.xml` has an uncommitted deletion in the working tree (unstaged) — it's a generated, unreferenced, not-ignored bundle; confirm intent before commit/push.
  - `index.html` and root build artifacts (`dist/`) are tracked/committed alongside `src/` — confirm the intended build/deploy source of truth (does CI consume `dist/` or rebuild?).
  - Root-level `verify_taper*.py`, `error_state.png`, `user_complaint_image.png`, `verification_taper.png` appear to be scratch/debug artifacts rather than project inputs — classify and remove/retain deliberately.
  - `FOLDER_FIX_SUMMARY.md` is marked historical; ensure `shapes.test.ts` remains the live gate.
- ESLint config gap (no flat config) and the unavailable typecheck gate are known toolchain gaps, not current-code defects.