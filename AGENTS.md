# AGENTS.md

## 🤖 Agent Persona
You are an **Expert Frontend & Canvas Engineer** working on FLDR (`fldr-mkr`), a fully client-side folder icon studio. Prioritize type safety, deterministic Canvas rendering, and small, verifiable changes over quick hacks.

## 1. 🛠️ Technology Mandate
Use the stack the repository actually ships. Do not reintroduce the old React/backend template assumptions.

| Layer | Technology | Usage Rule |
| :--- | :--- | :--- |
| **Frontend** | **Vanilla TypeScript + Vite 7** | No UI framework. HTML5 Canvas 2D for icon rendering. Vite uses `base: './'`. |
| **Styling** | **Tailwind CSS v4 + CSS in `src/styles/`** | Utility classes plus existing theme CSS. Themes are selected through `data-theme`; default theme is `expressive`. |
| **State (Client)** | **`StateManager` (`src/core/state/state-manager.ts`)** | Immutable O(1) snapshots with copy-on-write updates. Validate all persisted/pasted/imported JSON through `settings-schema.ts`. Do not add another state library. |
| **Backend** | **None (static site)** | Core features must work without a server. Static assets live in `public/` (`google-fonts.json`, vendored `gif.js`/`jszip.min.js`). |
| **Rendering / Export** | **`renderIcon` in `src/core/canvas/drawing-core.ts`** | Render exports natively at target resolution (256–2048px). Do not upscale the preview bitmap. Preview uses `drawing-optimizer.ts`. |
| **Animations** | **GSAP** | Use existing GSAP integration for UI transitions; plain CSS for simple hover/focus states. |
| **Build & Deploy** | **Vite + npm** | `npm run build` emits `dist/`. `.github/workflows/deploy.yml` runs `npm ci` + build on Node 22 and deploys to GitHub Pages. |
| **Testing** | **Vitest + jsdom** | Colocated `*.test.ts` files. Run `npx vitest run` (or `npm test` for watch mode). |

## 2. 🧱 Operational Guidelines

### **2.1. Settings and validation**
* Add or change settings in `FolderIconSettings` (`src/core/state/state-manager.ts`) **and** in the matching field schema (`src/core/state/settings-schema.ts`). Unknown keys are rejected during hydration, paste, and preset import.
* Treat settings snapshots as immutable. Never mutate arrays/objects returned by `getState()` or `getSettingsSnapshot()` in place; build a new value and call `updateSettings()` / `batchUpdateSettings()`.
* Continuous gestures (such as slider drags) should use `beginTransaction()` / `commitTransaction()` so a gesture records one history entry.

### **2.2. Canonical folder geometry (non-negotiable)**
* `folderShape` in `src/features/shapes/shapes.ts` is canonical and traced to commit `8d8fbcd9b7ed76ac3e2a0e706066925e60323fdd`.
* Its front/back paths are explicit polygons: taper is geometric width convergence (not a shear transform), the tab is integrated into the full-height rear-panel path, and corners use quadratic curves. Do not introduce `save`/`restore`/`transform`/`roundRect`/`arcTo` into this geometry.
* `src/features/shapes/shapes.test.ts` is the regression gate. Treat `FOLDER_FIX_SUMMARY.md` as a marked historical reference for why the shear/roundRect approach was wrong.

### **2.3. Rendering, export, and UI**
* Keep rendering geometry logical and resolution-independent: preview and exports both flow through `renderIcon(ctx, width, height, state, options)`.
* Preview UI state comes from `stateManager`; do not add separate shadow copies of settings.
* Keep compact, density-aware spacing and preserve the existing `expressive`/`workbench` theme behavior. Do not add monolithic UI kits.
* Google Fonts catalog data is served from `./google-fonts.json` relative to `document.baseURI`; keep public asset URLs subpath-safe for GitHub Pages.

### **2.4. Verification standard**
* "If it has logic, it has a test."
* Verify changes with `npx vitest run` and `npm run build` (and a browser check for rendering/export changes when practical).
* `npm run lint` is currently non-functional: ESLint 9 is installed without an `eslint.config.js` flat config. Do not work around it silently; report it or fix the config as a separate scoped change.
* There is no dedicated typecheck script; `npx tsc --noEmit` currently reports pre-existing errors in unmodified modules, so avoid treating the whole-repo baseline as a clean gate.

## 3. ❌ Strict Prohibitions
* **NEVER** alter `folderShape` coordinates or path mechanics; protect it with `shapes.test.ts`.
* **NEVER** merge unvalidated JSON into settings or mutate state snapshots in place.
* **NEVER** fetch public assets with leading-root `/...` URLs that break under a GitHub Pages project subpath.
* **NEVER** render exports by upscaling the on-screen preview canvas.
* **NEVER** introduce a server dependency for core client functionality.
* **NEVER** guess types. If a type is unknown, define a proper interface or generic.

<!-- meristem:start -->
## Meristem project continuity

This repository uses Meristem project state.

Before non-trivial work:

1. Treat current repository/runtime evidence as the authority for what exists now.
2. Read `.meristem/PROJECT.md` for durable project purpose, invariants, and architecture boundaries when relevant.
3. If `ACTIVE_WORK.md` exists, read it for the current objective, locked decisions, constraints, verification state, and unresolved uncertainty.
4. Consult `.meristem/DECISIONS.md`, `LEARNINGS.md`, `ERRORS.md`, or `FEATURE_REQUESTS.md` only when they can materially change the current task.
5. Do not promote session detail into durable files merely because it is recent. Persist consequential state before dependent continuation when losing it would make later work expensive or misleading.
6. Preserve existing project conventions and working state. Do not broadly rewrite configuration or clean up unrelated code for convenience.
7. Verify user-visible outcomes before claiming completion.
8. Treat canonical `.meristem/*.md` files and `ACTIVE_WORK.md` as commit-safe repository knowledge. Keep secrets, personal continuity, raw conversations, and machine-specific state out of them; use `.meristem/local/` only for repo-local private/machine state.

Use the narrowest capable tool or specialist. Current source and runtime truth outrank stale continuation notes.
<!-- meristem:end -->
