# Code freeze checklist

Run from a clean clone of `main` after the last merge. Commands exist in `package.json`, `server/package.json` or `vite.config.ts`.

- [ ] All PRs merged; no open PR targets `main`.
- [ ] CI green on `main` (`.github/workflows/ci.yml`).
- [ ] `vp run check` passes (`vp check`, doc and Chapter 4 checks, dependency-cruiser).
- [ ] `vp run -r test` passes.
- [ ] `vp run server#test` passes (server tests only run this way).
- [ ] `vp run test:e2e` passes (needs `vp run db:up`).
- [ ] `vp run -r build` passes.
- [ ] `vp run demo:reset` restores the demo data; `vp run demo` then runs it.
- [ ] README setup and run steps work on a clean clone with no extra steps.
- [ ] `.env` is not tracked and not in the archive; no keys in the repo; `.env.example` is present.
- [ ] Deployed copy torn down per ADR 0116: Render service and Postgres deleted, R2 test objects removed, keys rotated.
- [ ] Open issues triaged: each closed or listed as future work in Chapter 6 (`docs/chapter6/`).
- [ ] Tag the commit: `git tag v1.0-final`, then push the tag.
- [ ] Build the archive from the tag: `git archive --format=zip -o MR_LIM_QI_CAI_TP072229_APU3F2605SE_SE_FYP_SOURCE_CODE.zip v1.0-final` (tracked files only, so `node_modules` and `.env` are excluded).
- [ ] Unzip it in a new folder; confirm no `node_modules` or `.env`, then follow the README from there.
- [ ] Put the zip in the CD folder FINAL SYSTEM with the database (see `packaging.md`).
