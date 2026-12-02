# STATE: the live ledger

Read this first in any new orchestrator or ticket session. The orchestrator keeps it current; every session it starts
reports back, and the orchestrator records the outcome here. Plan and dates: [PLAN.md](PLAN.md). The last
orchestrator's summary at handoff: [HANDOVER.md](HANDOVER.md).

## Now (updated 2 Dec 2026)
- **Phase:** 0, Realign (2 Dec). Submission is Wed 16 Dec, 11:59 pm: 14 days left.
- **Scope:** frozen on 2 Dec (user). From now on, only fixes, #145 (demo logins), #173 (dependency advisories) and UAT-blocking bugs.
- **Workflow:** code through `/cai:ticket` (cai-home `cai:*` agents, Matt Pocock's `tdd` as a tool), with the
  `ship-feature` skill as the NotaLah adapter; `cai:escalator` when a test fails twice. Report through the project's
  `writer` agent and `fyp-standards` skill, `cai:judge` for rubric grading and `cai:verifier` for citations; Markdown
  drafts in `../FYP_Submissions/drafts/`, one `.docx` pass at the end.
- **Orchestrator:** Opus medium; Opus high only for spec audit and the final `.docx` pass; Sonnet builds, Haiku looks up.
  Handoff at about 350k context or at a phase checkpoint.

## Phase checklist
| Phase | Window | Exit criterion | Status |
|---|---|---|---|
| 0 Realign | 2 Dec | STATE.md, SPEC.md, tech-stack.md, scope ledger vs IR, PLAN.md roadmap merged | in progress |
| 1 Code complete | 3-4 Dec | all checks and E2E green on main, #145 and #173 closed, feature freeze tagged `v1.0-uat` | pending |
| 2 UAT + meeting #3 | 5-9 Dec | 5 participants (4 peers, 1 lecturer) done, results in `testing/uat/`; meeting #3 held and logged | pending |
| 3 Report | 3-13 Dec | Chapters 1-6 drafted, report-lane issues closed, `.docx` pass done | pending |
| 4 Package | 14-16 Dec | deliverables named and checked, submitted | pending |

## Session ledger
One row per session or subagent the orchestrator starts. Newest last.

| Date | Who (model) | Goal | Outcome |
|---|---|---|---|
| 2 Dec | orchestrator (Opus medium) | realign, Phase 0 | in progress |
| 2 Dec | 3 transcript miners (Haiku) | past user decisions, 29 Oct-2 Dec | done: `../run-logs/realign_2026-12-02/decisions_digest.md` |
| 2 Dec | tester (Sonnet) | baseline on main 11f95c7 | check, shared (17), client (221), build pass; server tests and E2E not run: Docker Desktop was off |
| 2 Dec | report inventory (Haiku) | dissertation state | Ch 1-4 in `.docx` (dated 15 Oct); Ch 5-6 placeholders; 5 activity + 5 sequence diagrams; 149 screenshots; 0 code snippets; no UAT results |
| 2 Dec | spec auditor (Opus high) | SPEC.md, tech-stack.md vs IR | done: FR1-18 built; NFR1-3 built; NFR4-5 wait on UAT; FR19-33 additions built; R41 not built; NFR1 is 3 s in the IR (met), 300 ms is stretch NFR9 |
| 2 Dec | orchestrator | owner decisions | #110 closed; 3 stale worktrees removed; remote branch deletion left to owner (hook blocks it); CI e2e/mutation stay advisory until Phase 4 |
| 2 Dec | scribe (Sonnet) | ADR 0111 (UAT 5, 5-9 Dec), 0112 (300 ms stretch not met), traceability re-map | done; NFR1 2 of 2 TCs passing, NFR9 1 of 2; `vp run check` pass |
| 2 Dec | tester (Sonnet) | server tests, E2E, demo seed path | server 491 pass; E2E 8/8 (TC4 flaked once: #176); uat:reset refuses dev DB (#175); feed works after uat:seed |
| 2 Dec | owner | spec-audit decisions | FR20-33/NFR6-10 confirmed; R41 cut to future work; supervisor verbal OK on additions; FR8 = 62% |

## Phase 1 queue (one `/cai:ticket` session each)
1. PR #145 demo logins: rebase on main, review, merge.
2. #175 demo DB one-command reset and seed (after #145).
3. #173 dependency advisories (disjoint from 1-2; may run in parallel).
4. #176 E2E-TC4 flake. 5. #177 FR32 test case.

## Waiting on the user
- UAT: confirm 4 peers and book the lecturer session (#86). Participants are anonymised as P1-P5 with role and
  demographic only.
- Run the remote-branch deletion command (the guard hook blocks it for agents).
- Book meeting #3 and put supervisor sign-off on the additions on its agenda; (week of 7 Dec); log meeting #2 (12 Nov) on PG Bank.
