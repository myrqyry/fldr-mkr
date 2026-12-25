<!-- meristem-template:v1 -->
# Learnings

Project-local reusable lessons. A learning should prevent future work or error, not merely narrate what happened.

Use entries like:

## 2026-12-25 — Toolchain gates are weaker than AGENTS.md implies

**Signal / failure:** `npm run lint` and a clean `npx tsc --noEmit` are commonly assumed to be reliable gates, but neither is functional/clean.
**Mechanism:** ESLint 9 is installed without a flat `eslint.config.js`, so `npm run lint` cannot resolve a config. There is no typecheck script, and `npx tsc --noEmit` reports pre-existing errors in unmodified modules.
**Scope:** Toolchain/config, not current source defects. Must not be "fixed" by adding an eslint config or suppressing errors as a side effect of unrelated work.
**Evidence:** `package.json` (`lint` script, no `typecheck`); `AGENTS.md` §2.4; full-repo `tsc` baseline has pre-existing errors.
**Recommended behavior:** Treat `npx vitest run` and `npm run build` as the real gates. Report lint/typecheck gaps as known toolchain debt; do not silently add config or per-file ignores to fake a green gate.
**Validation status:** observed

**Signal / failure:**  
**Mechanism:**  
**Scope:**  
**Evidence:**  
**Recommended behavior:**  
**Validation status:** observed | tested | unvalidated