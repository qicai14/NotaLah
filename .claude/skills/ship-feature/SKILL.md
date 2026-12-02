---
name: ship-feature
description: NotaLah adapter for /cai:ticket - private worktree test DB, branch name, builder choice, extra review passes, records, 5x flake check, browser pass and clean-up. Use in every NotaLah ticket session, loaded before /cai:ticket's start step.
---

# NotaLah adapter for `/cai:ticket`

`/cai:ticket <n>` runs the ticket. This file holds only what NotaLah adds to or overrides in its steps. The issue
must hold an agreed spec; otherwise grill the user first (`mattpocock-skills:grilling`). If only the `Touches:`
line is missing, add it to the issue yourself (records below included). A ticket session ends at an open PR: never pass `--merge` to `ship_tick.py` or run
`gh pr merge`. The orchestrator verifies and merges.

## Start (ticket step 2)
- Run `ticket_start.py` from the main checkout `FYP_Project/`, with
  `--cmd "vp run check && vp run -r test"` and a short `--slug`.
- Branch override: the script makes `<issue#>-<slug>`; rename it before the first push to the repo's
  `<type>/<issue#>-<slug>` (`feat`, `fix`, `chore`, `docs`): `git -C "<worktree>" branch -m <type>/<issue#>-<slug>`.
- In the new worktree: copy `.env` from the main checkout, point `DATABASE_URL` and `TEST_DATABASE_URL` at
  `notalah_test_<short>` (`<short>` is the issue number) with `sed -i`, then
  `docker exec fyp_project-db-1 createdb -U notalah notalah_test_<short>`, `vp install` and
  `vp run server#db:migrate:test` (an unmigrated DB shows up as 500s in the browser pass).
  Never read or print `.env`; never touch the dev DB `notalah`.
- One ticket at a time per main checkout: the test gate is a single file, `.cai/test-gate.json`.

## Build (ticket step 3)
- Builder: `cai:implementer` for server and logic (`model: opus` for ranking, auth, real-time), `frontend` for UI,
  `scribe` for pure text. Every Bash call starts with `cd "<worktree>" &&`; edits use absolute paths inside it.
- Every builder brief: load the `fyp-standards` and `typescript-best-practices` skills, use `mattpocock-skills:tdd`
  at the seams in the issue's testing decisions, stop on an open decision that changes behaviour or data shape, and
  report files changed, commands with results, what is not verified, and `Left:`.
- The builder names the next free ADR number (`docs/adr/`) and TC IDs; for parallel branches the orchestrator
  reserves them.
- Same test fails twice: `cai:escalator` diagnoses, the builder applies its plan.
- Records, in the same PR: TC rows ([testing.md](../../../docs/conventions/testing.md)), ADR, `docs/PLAN.md`
  milestone line, Chapter 4.3 data dictionary for schema changes, and anything else
  [delivery.md](../../../docs/conventions/delivery.md) lists.

## Review (ticket step 4, run by the ticket session itself)
- Anything that tests or serves the app shares one test DB and ports: one agent at a time, in the foreground
  (builder included). Run `tester` last, on the fixed head, after `cai:reviewer` and `/verify` have returned.
- `cai:reviewer` brief: load `fyp-standards`, diff against `origin/main`, check for duplicate TC IDs and ADR numbers.
- `no-comments` on the diff, pre-approved: delete, no encodings, report open constraints.
- `security-reviewer` beside `cai:reviewer` when the diff touches auth, cookies, sessions, sharing, uploads, the
  proxy, CI secrets or Docker.
- `tester` in the worktree: `vp run check`, `vp run -r build`, then the flake check, `vp run --no-cache -r test`
  five times (every run's counts, any failure verbatim), plus E2E for user flows. Wait for it in the foreground:
  the cai test gate runs the tests again on the same DB whenever a turn ends.
- UI change: browser pass at 1440 and 375 px, light and dark. It uses ports 4000/5173, one worktree at a time.

## PR (ticket steps 5 to 7)
- Every leftover becomes an issue with `Traceability:`, `Blocked by:` and `Touches:` lines
  ([issue-tracker.md](../../../docs/agents/issue-tracker.md)).
- Merge `origin/main` into the branch right before the PR; resolve conflicts there. Body from
  `mattpocock-skills:pr`, with the ADR number and `Closes #<issue>`. No AI attribution lines.
- Before the five-field report: stop what you started. Close every browser (`agent-browser close`, preview tabs and
  servers) and free ports 4000 and 5173 (`netstat -ano | grep -E ':(4000|5173) .*LISTENING'`, then
  `taskkill //F //T //PID <pid>` for your own processes). Leave Docker Postgres up.

## After the orchestrator says it merged
From the main checkout (removing a worktree from inside it leaves a locked folder on Windows):
```bash
git worktree remove "<worktree>"
docker exec fyp_project-db-1 dropdb -U notalah notalah_test_<short>
git branch -d <branch>   # -d accepts a squash-merged branch only while origin/<branch> is still tracked
git fetch --prune        # last, after -d for every merged ticket; GitHub already deleted the remote branches
```
If `-d` refuses, keep the branch and report it; the cai git guard blocks forced and remote deletes.
