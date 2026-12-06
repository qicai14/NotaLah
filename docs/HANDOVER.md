# Handover: 6 Dec 2026 (orchestrator -> next orchestrator)

Read [STATE.md](STATE.md), [PLAN.md](PLAN.md) (gates to 16 Dec), [SPEC.md](SPEC.md). Phase 1 is done. Phase 2 (UAT, #86)
and the expert review are pending. Phase 3 (report) is in progress in `../FYP_Submissions`.

## State of `main` (22d5e6b)
- Merged since the 4 Dec handover: #213 brand and landing (ADR 0119), #214 varied landscape seed and faculty module
  catalogue (ADR 0120), #215 editor hashtag suggestions, music browse, no code-language menu (ADR 0121), #217 app-wide
  Fable theme, cream light and forest-green dark (ADR 0122), #219 and #220 UI polish (issue #218).
- Tests: client suite green (245 pass; UI-TC1 59 contrast pairs, CLI-TC125 timeAgo); server 516 pass, 2 skipped;
  e2e 9/9 in light and dark. CI green.
- ADRs: next free is 0123.

## Open
- #200: flaky tests under parallel load (OPS-TC21/22 seed tests, `scripts/check-deps.test.mjs`); branch `fix/200-shared-build-race`.
- Report-lane issues #106, #149, #150.
- #86 UAT recruitment.

## User steps
1. `vp install`, then `git config core.hooksPath .vite-hooks/_`
2. `vp run db:up`
3. `vp run demo:reset`
4. `vp run demo` (demo DB on http://localhost:5173). Demo accounts use `UAT_PASSWORD` when set, otherwise `${role}123`.
5. Deploy needs a Render account (ADR 0116). The owner pastes keys into the Render dashboard.

## Owner decisions pending
- Phone note page shows a tall black box (E2E-TC9 pins it): keep or fix.
- Tag `v1.1-uat` on the themed build (`v1.0-uat` already marks da7c06c, before #213-#220; do not move it).
- Showcase notes: 15 (ADR 0117, OPS-TC21, `notes.ts`); the PR #214 body says 11, so drafts should use 15.
- Table 5-1 recount.
- Screenshot retakes: Ch 5 Figs 5-3 to 5-29, wireframes 01, 22 and 26, UC29 PNGs.

The same items are in [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

## Next, in order
1. #86 UAT round, then Ch 5 5.4 and Ch 6 results; `.docx` pass for Ch 5-6.
2. #200 flaky tests.
3. Code freeze per `docs/submission/code-freeze-checklist.md`; tag; package per `packaging.md`.

## Known limits
- Worktree commits need `--no-verify` after a manual `vp run check` (the hook path is broken there).
- Docker Desktop's engine can hang: restart Docker Desktop.
