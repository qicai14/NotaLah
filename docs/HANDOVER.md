# Handover: 7 Dec 2026 (orchestrator -> next orchestrator)

Read [PLAN.md](PLAN.md) (gates to 16 Dec), [SPEC.md](SPEC.md). Phase 1 is done. Phase 2 (UAT, #86)
and the expert review are pending. Phase 3 (report) is in progress in `../FYP_Submissions`.

## State of `main` (83f7780)
- Merged since the 6 Dec handover: #228 expert card wording, form and handover; #230 (closes #229) e2e Playwright
  config loads the root env file; #231 UAT folder self-starting ([README](testing/uat/README.md) "Start here", then the
  [facilitator guide](testing/uat/facilitator-guide.md); `results/sessions.csv` facilitator log).
- Tests: CI green on 83f7780. Local run 6 Dec on 48b1ea4: shared 17, server 518 pass and 2 skipped (MSG-TC25 timing
  flake under parallel load; passes alone 5/5 and in CI), client 249, root scripts 38. Local e2e 9/9 on cff12b8.
- Expert card walked end to end on 6 Dec, locally and on Render (guest and
  the throwaway test lecturer account, still on Render). The owner dismissed the walk-test report and reset the demo DB.
- Table 5-1 is merged on `report-lane-1203` in FYP_Submissions (ca5237f): 724 IDs, 709 pass, 1 fail (SRCH-TC23, misses
  300 ms), 14 not run. E2E rows are from CI.
- ADR [0125](adr/0125-one-standard-demo-uat-password.md): one standard demo and UAT password (see
  [0124](adr/0124-seed-demo-content-on-expert-deployment.md), #229, #230). Next free ADR: 0126.

## Open branches and PRs
None open.

## User steps
1. Open [testing/uat/README.md](testing/uat/README.md), "Start here", then follow facilitator-guide.md (first command: `vp run demo:reset`).
2. Export both Google Forms to `../run-logs/uat-raw/`.
3. Send the expert invite (in `../run-logs/`, state: ready, not yet sent) and the Teams reminder.
4. After this PR merges, delete the merged local branches: `git branch -D docs/86-antigravity-kickoff fix/229-e2e-load-env worktree-agent-abcb4105186309a74 worktree-agent-ac982d293f5731897 worktree-agent-aef83231e5798b6dd docs/handover-1207`
5. Answer the two new items in [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md) (slide count, Super Like remark).
6. Owner to-do, 12 Dec 2026: tear down the Render expert deployment: delete the web service and the database, delete the R2 `i/` objects, rotate the keys. Record the date here. The runbook ([guides/render-expert-deploy.md](guides/render-expert-deploy.md)) is then history.

## Next, in order
1. Ch 4.5.2 rewrite to ADR 0115 (can start now; it still describes the earlier moderated UAT plan).
2. Compile the UAT results (#86: at least 20 students, 1 lecturer, 1 admin-card student; experts on Render).
3. Ch 5 5.4 and Ch 6 from the results.
4. `.docx` pass (#150, #149, #106 report lane).
5. Code freeze per `docs/submission/code-freeze-checklist.md`; tag; package per `packaging.md`.

## Known limits
- Worktree commits need `--no-verify` after a manual `vp run check` (the hook path is broken there).
- Docker Desktop's engine can hang: restart Docker Desktop.
- The Render admin, expert and test-lecturer passwords differ from the standard one (ADR 0125).
- The relevance-seed labels part of #86 is not covered yet.
