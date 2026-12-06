# Handover: 6 Dec 2026 (orchestrator -> next orchestrator)

Read [STATE.md](STATE.md), [PLAN.md](PLAN.md) (gates to 16 Dec), [SPEC.md](SPEC.md). Phase 1 is done. Phase 2 (UAT, #86)
and the expert review are pending. Phase 3 (report) is in progress in `../FYP_Submissions`.

## State of `main` (c312316)
- Merged since the 4 Dec handover: #213 brand and landing (ADR 0119), #214 varied landscape seed and faculty module
  catalogue (ADR 0120), #215 editor hashtag suggestions, music browse, no code-language menu (ADR 0121), #217 app-wide
  Fable theme, cream light and forest-green dark (ADR 0122), #219 and #220 UI polish (issue #218).
- Merged since: #223 plain Email labels and lecturers choose a faculty (FR34, ADR 0123; closes #222), #224 root test
  race (closes #200). Tag `v1.1-uat` is on 7b7e4ab.
- Tests: client suite green (245 pass; UI-TC1 59 contrast pairs, CLI-TC125 timeAgo); server 516 pass, 2 skipped;
  e2e 9/9 in light and dark. CI green.
- ADRs: next free is 0124.

## Open
- Report-lane issues #106, #149, #150.
- #86 UAT recruitment.

## User steps
1. `vp install`, then `git config core.hooksPath .vite-hooks/_`
2. `vp run db:up`
3. `vp run demo:reset`
4. `vp run demo` (demo DB on http://localhost:5173). Demo accounts use `UAT_PASSWORD` from `.env` for every role
   (the owner removed a stale shell-level `UAT_PASSWORD` that overrode the env file).
5. Deploy needs a Render account (ADR 0116). The owner pastes keys into the Render dashboard.

## Owner decisions pending
- Render deploy: the owner has an account; the steps are in the runbook.
- Screenshot retakes: Ch 5 Figs 5-3 to 5-29, wireframes 01, 22 and 26, UC29 PNGs (in progress).
- Review of report branch `drafts-1206-facts` (Table 5-1 recount, 720 IDs).

The same items are in [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

## Next, in order
1. #86 UAT.
2. The `.docx` pass for Ch 5-6.
3. Code freeze per `docs/submission/code-freeze-checklist.md`; tag; package per `packaging.md`.

## Known limits
- Worktree commits need `--no-verify` after a manual `vp run check` (the hook path is broken there).
- Docker Desktop's engine can hang: restart Docker Desktop.
