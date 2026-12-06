# Handover: 6 Dec 2026 (orchestrator -> next orchestrator)

Read [STATE.md](STATE.md), [PLAN.md](PLAN.md) (gates to 16 Dec), [SPEC.md](SPEC.md). Phase 1 is done. Phase 2 (UAT, #86)
and the expert review are pending. Phase 3 (report) is in progress in `../FYP_Submissions`.

## State of `main` (48b1ea4)
- Merged since the 4 Dec handover: #213 brand and landing (ADR 0119), #214 varied landscape seed and faculty module
  catalogue (ADR 0120), #215 editor hashtag suggestions, music browse, no code-language menu (ADR 0121), #217 app-wide
  Fable theme, cream light and forest-green dark (ADR 0122), #219 and #220 UI polish (issue #218).
- Merged since: #223 plain Email labels and lecturers choose a faculty (FR34, ADR 0123; closes #222), #224 root test
  race (closes #200). Tag `v1.1-uat` is on 7b7e4ab.
- Merged since: #225 owner answers, #226 Render start command moved into the Docker CMD, #227 demo content seeded on
  the expert deployment with a throwaway password (ADR 0124).
- Render (ADR 0116) is live and seeded; the database is private-only. The first load after
  idle took 47 s.
- Expert card walked end to end on 6 Dec, locally and on Render (as guest and with a throwaway lecturer account). Every
  row passes. The card and form wording is fixed in #228.
- Tests: client suite green (245 pass; UI-TC1 59 contrast pairs, CLI-TC125 timeAgo); server 516 pass, 2 skipped;
  e2e 9/9 in light and dark. CI green.
- ADRs: next free is 0125.

## Open
- Report-lane issues #106, #149, #150.
- #86 UAT recruitment.
- Owner dismisses one walk-test report on Render note 61, as admin.
- Owner sends the expert invite and the Teams reminder.
- Owner runs `vp run demo:reset` before the #86 UAT. The walk left a Super Like on note 62 and a comment and a report
  on note 63 in the local demo DB.

## User steps
1. `vp install`, then `git config core.hooksPath .vite-hooks/_`
2. `vp run db:up`
3. `vp run demo:reset`
4. `vp run demo` (demo DB on http://localhost:5173). Demo accounts use `UAT_PASSWORD` from `.env` for every role
   (the owner removed a stale shell-level `UAT_PASSWORD` that overrode the env file).
5. Render is deployed (ADR 0116, ADR 0124). The owner pastes keys into the Render dashboard.

## Owner decisions pending
- Screenshot retakes: Ch 5 Figs 5-3 to 5-29, wireframes 01, 22 and 26, UC29 PNGs (in progress).
- Review of report branch `drafts-1206-facts` (Table 5-1 recount, 720 IDs).

## Update, 7 Dec 2026
- #229 and #230 merged. The e2e runner loads `.env`, so one `UAT_PASSWORD` covers the demo, UAT and local e2e. Local
  e2e is 9/9 on cff12b8.
- Table 5-1 is filled and merged on `report-lane-1203` in FYP_Submissions: 724 IDs, 709 pass, 1 fail (SRCH-TC23),
  14 not run. This replaces the 720 IDs above.
- The Render admin keeps a separate, stronger password (`admin:create` requires 12 or more characters, with upper
  case, lower case and a digit).
- New [testing/uat/antigravity-kickoff.md](testing/uat/antigravity-kickoff.md): the brief for the Antigravity agent
  that assists the facilitator in the #86 round.

The same items are in [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

## Next, in order
1. #86 UAT.
2. Table 5-1 pass columns from a fresh full-suite run on main.
3. Ch 5 5.4 and Ch 6 from the UAT results.
4. The `.docx` pass for Ch 5-6.
5. Code freeze per `docs/submission/code-freeze-checklist.md`; tag; package per `packaging.md`.

## Known limits
- Worktree commits need `--no-verify` after a manual `vp run check` (the hook path is broken there).
- Docker Desktop's engine can hang: restart Docker Desktop.
