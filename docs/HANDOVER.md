# Handover: 4 Dec 2026 (overnight autopilot -> next orchestrator)

Read [STATE.md](STATE.md), [PLAN.md](PLAN.md) (gates to 16 Dec), [SPEC.md](SPEC.md). Step log of the night:
`../run-logs/AUTOPILOT_2026-12-04.md`. Phase 1 done; Phase 2 (UAT) waits on recruitment (#86); Phase 3 (report) has
Ch 1-4 in the `.docx`, Ch 5-6 drafted and judged.

## State of `main` (58545d8)
- Merged 4 Dec: #203 (UAT form: personal-account login fix, expert section E with the four APU categories), #204
  (Ch 4 UC26, UC28, UC30 spec tables checked against the code), #205 (ADR 0115 attribution, lecturer task card on the expert form,
  agent-workflow rules), #206 (`docs/submission/` packaging table and code-freeze checklist), #207 (Ch 4 intro counts).
- Tests, local run 3 Dec at 219e6d6: server 512 pass, 2 skipped; root suites 500 pass with one 5 s timeout in
  `scripts/check-deps.test.mjs` (#200). CI green on every merge.
- ADRs: 0118 (UAT analysis without a significance test). Next free: 0119.

## Report (`../FYP_Submissions`, branch `report-lane-1203`, local only, never pushed)
- Drafts: sign test dropped; Part I tools named (Google Forms, CSV analysed by an AI agent, charts exported) with the
  AI use disclosed; citations resolved from opened sources (92 references); SUS rule cited secondary via an opened sheet.
- Judge v2 (Opus): Ch 3 68/100 (band 55-64), Ch 5 138/180 (77%, 55-64), Ch 6 115/150 (77%, 65-74); every Should-fix
  applied (4231095, 874c684, 0851c3e). Test-case tables: `drafts/ch4_5_test_plan_tables.md`, `drafts/ch5_3_test_results_tables.md` (68db71d).
- `.docx`: Ch 1-4 replaced (298719e, 8c266f5, 865d8c1, ac48165, e21a7e3); backup `backup/<docx name>_pre-1204.docx`.

## User steps
1. `vp run demo:reset` (seed is 72 notes; restart Docker first if Postgres is slow).
2. Expert form: delete the old form, re-run `buildExpertForm` from `docs/testing/uat/form.gs` on main; preview each form
   as student, lecturer and admin.
3. In Word: select all, F9 (TOC, lists, SEQ captions); render the 64 Ch 4 activity/sequence diagrams from
   `docs/chapter4/diagrams/src` and replace the highlighted placeholders; fix Appendix H "Table 56" (now 77); visual check.
4. Decide: keep or cut the linking prose the `.docx` writer added to Ch 4 (paragraph under each use case table, 4.6 Summary).
5. Supervisor: video length (slides 5-7 min vs skill 3 min), departures in ADR 0115, the word count (about 46-50k).
6. #200: run `/cai:ticket 200 --go` interactively (the cai gate's temp worktree has no node_modules headless).
7. Delete merged remote branches; archive the option-c session; remove stale worktree `.claude/worktrees/agent-a9a2fb3b6ce91f0f0`.

## Next, in order
1. #86 UAT recruitment and the round (5-9 Dec), then Ch 5 5.4 and Ch 6 results; `.docx` pass for Ch 5-6.
2. #200 flaky root tests. 3. Code freeze per `docs/submission/code-freeze-checklist.md`; tag; package per `packaging.md`.

## Known issues
- Running `vp install` rewrites `core.hooksPath` to an absolute path and every commit then fails: reset with
  `git config core.hooksPath .vite-hooks/_`.
- cai usage governor stops new agents at 75% of the 5-hour window. Auto mode blocks `branch -D`; `branch -d` works.
