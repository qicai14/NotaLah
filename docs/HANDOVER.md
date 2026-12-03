# Handover: 3 Dec 2026, 12:20 (overnight autopilot -> next orchestrator)

Read [STATE.md](STATE.md) (ledger), [PLAN.md](PLAN.md) (gates to 16 Dec), [SPEC.md](SPEC.md). Step log of the night:
`../run-logs/AUTOPILOT_2026-12-03.md`. Phase 1 is done; Phase 2 (UAT, expert deployment) and Phase 3 (report) are next.

## State of `main` (da7c06c, tag `v1.0-uat`)
- Merged 3 Dec: #192 (#185 desktop-first viewer, 16:9 default, ADR 0113), #191 (handover docs), #190 (#181
  checksum-pinned ffmpeg 8.1.3, ADR 0114), #193 (option C: `/cai:ticket` is the single ticket entry point).
- `v1.0-uat` tagged on da7c06c after main CI was green. Repo `delete_branch_on_merge` is on.
- Tests on the deploy-prep base: server 506 pass, client 239, shared 17; `vp run check` green.
- ADRs: 0115 reserved for the 3 Dec UAT plan (supersedes 0111, comes with #194); 0116 written in deploy prep
  (uncommitted, below). Next free: 0117.

## Open work
| Item | Where | Needs |
|---|---|---|
| UAT pack #194 (Refs #86) | branch `claude/86-uat-pack-949347` (9976361), CI green, mergeable | Owner decision on the feed-comparison result and supervisor points (run-logs "Needs you"); session uat-pack waits for owner input |
| Expert deploy prep | worktree `.claude/worktrees/agent-a7d81d070ef5f858e`, branch `chore/expert-deploy-prep`, **staged, not committed** | Commit, push, PR, verify green. Reviewer + security-reviewer: no Blocking, all fixes applied |
| Ch 4 second review | `../run-logs/ch4-second-review-2026-12-03.md` | 1 Blocking (UC14 spec vs code), 12 Should-fix, 32 Nit; one writer session applies them |

## User steps
1. Fix commits (every checkout fails the pre-commit hook): `core.hooksPath` is an absolute `C:\...` path; the hook
   puts it in `PATH`, where the `C:` colon splits it. In `FYP_Project`: `git config core.hooksPath .vite-hooks/_`
2. Commit the deploy prep in its worktree: `git commit -m "chore(deploy): single-origin Render free-tier deploy for the expert round (ADR 0116)"`,
   then `git push -u origin chore/expert-deploy-prep` and `gh pr create`. Then `git stash drop` the stale copy (stash
   "deploy-prep copy") in the main checkout, and commit this handover on `docs/handover-1203`.
3. `vp run demo:reset` (the #185 aspect change; auto mode blocks agents from it).
4. Decide #194: accept the ranked-vs-newest result (ranked 1.30 vs 1.50 matching notes) and report it honestly, or
   change the design before collecting; fill in contacts, supervisor, AI provider, expert withdrawal date.
5. Decide UC14: change the spec to match the code (default) or build admin moderation actions in search.
6. Deployment after the PR merges: Render account, apply the Blueprint, R2 keys in the dashboard (runbook in
   `docs/conventions/project-rules.md`). Archive the option-c session from the sidebar.

## Next, in order
1. Merge deploy prep and #194 under the merge rule; record ADR 0115 if #194 lacks it.
2. Writer session: Ch 4 fixes from the second review.
3. Phase 3 report lane: #106, #107, #147-#149 (Ch 1-3), Ch 5-6 drafts, `cai:judge` against the rubric; `.docx` pass 11-13 Dec.

## Known issues
- cai governor stops new agents at 75% of the 5-hour window; plan work after resets.
- Auto mode blocks agents from git config/hooksPath changes and `git reset --hard`: owner steps.
- uat-pack and option-c sessions are linked to an archived orchestrator; message them only through the owner.

## Owner decisions still in force (3 Dec)
Testing = automated + performance + one anonymous UAT round (20+ students, 1 lecturer, localhost, one Google Form with
SUS and ranked-vs-chronological relevancy); up to 3 disclosed experts on a free-tier deployed copy (fallback localhost);
tickets run one at a time via headless `claude -p "/cai:ticket <n> --go"`. Full text:
`../run-logs/realign_2026-12-02/handoff-2026-12-03.md`.
