# ACTIVE_WORK

Project: FLDR (`folder-icon-generator`), branch `main`, head `61b9fde` (docs reconcile).
Captured: 2026-12-25.

## Outcome
Establish and verify a durable Meristem project substrate, and hand off two uncommitted working-tree changes for a conscious decision.

## Current state (verified slices)
- **Meristem substrate — DONE (structural).** `.meristem/` created; `PROJECT.md` populated from evidence; `.gitignore` bounded `.meristem/local/` ignore block added (canonical `.meristem/*.md` not ignored). `meristem_init.py doctor` → `ready` (0 missing, 0 warnings). Files are untracked, not yet committed.
- **Bug fixes — DONE + committed (f5a92b4, 5ebe225).** Cleared all 33 `tsc --noEmit` errors; removed duplicate Ctrl+Z/Redo shortcut registrations; fixed 1–9 preset shortcuts to load `BUILTIN_PRESET_KEYS` by name; fixed `populateEffectGrids` pre/post grid wiring and switched to `stateManager.updateSettings`; wired GIF export via the download format selector (option + frame/delay controls), removed the dead `#downloadGifButton` listener. Added regression tests: `src/ui/dom/dom-utils.test.ts`, `src/features/presets/presets.test.ts`.
- **Verification (current tree) — DONE.** `npx vitest run`: 10 files / 46 tests pass. `tsc --noEmit`: 0 errors. `npm run build`: succeeds.
- **Working-tree changes (uncommitted):**
  - `repomix-output.xml` — deleted in working tree (unstaged). Generated, unreferenced, not-ignored 15,381-line bundle from old commit `d1257de`; no script/config references. Intent unknown — see Remaining.

## Remaining accepted scope / status
- Decide the `repomix-output.xml` deletion: intentional cleanup (then commit) or accidental restore? Do NOT commit it on assumption. It is a generated, unreferenced bundle; keeping it deleted is safe but confirm intent.
- Commit the Meristem substrate + `.gitignore`/`AGENTS.md` edits only if/when the user asks (no auto-commit/push per instructions). Bug fixes are already committed.

## Locked decisions / constraints (from project authority)
- Never alter `folderShape` geometry (`src/features/shapes/shapes.ts`); `shapes.test.ts` is the gate (passing).
- Never upscale preview bitmap for exports; always via `renderIcon`.
- Never mutate settings snapshots; validate JSON via `settings-schema.ts`.
- No server dependency; subpath-safe asset URLs.
- Commit-safe `.meristem/*.md`; private/machine state only in `.meristem/local/`.

## Current objective
Resolve the `repomix-output.xml` deletion intent, and commit-or-remove the Meristem substrate on request. Bug fixes and GIF export are complete and committed. No feature implementation is in flight.

## Verification
- `npx vitest run` → 46/46 pass (observed).
- `tsc --noEmit` → 0 errors (was 33; fixed).
- `npm run build` → succeeds (observed).
- NOT run: `npm run lint` (non-functional — no flat ESLint config).

## Open uncertainty
- Intent of `repomix-output.xml` deletion (uncommitted) — see Remaining.
- `dist/`/`index.html` tracked alongside `src/`; confirm deploy source of truth (CI rebuilds vs commits `dist/`).
- Root scratch/debug artifacts (`verify_taper*.py`, `error_state.png`, `user_complaint_image.png`, `verification_taper.png`) — classify, then remove/retain deliberately.
- `FOLDER_FIX_SUMMARY.md` is historical; confirm `shapes.test.ts` remains the live folder-geometry gate (it does pass).

## Relevant paths
- `.meristem/PROJECT.md` (purpose/invariants/architecture/uncertainty)
- `AGENTS.md` (agent rules; sole instruction file)
- `src/features/shapes/shapes.ts` + `shapes.test.ts` (canonical geometry)
- `src/core/canvas/drawing-core.ts` (`renderIcon`), `src/core/state/state-manager.ts` + `settings-schema.ts`

## Allowed actions and constraints
- Read/inspect freely. Do not commit/push/deploy unless explicitly asked. Do not silently add eslint config or ignore files to fake green gates. Do not touch `folderShape` coordinates.