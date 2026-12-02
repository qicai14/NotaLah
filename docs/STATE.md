# STATE: the live ledger

Read this first in any new orchestrator or ticket session. The orchestrator keeps it current; every session it starts
reports back, and the orchestrator records the outcome here. Plan and dates: [PLAN.md](PLAN.md). The last
orchestrator's summary at handoff: [HANDOVER.md](HANDOVER.md). Run log of 2 Dec: `../run-logs/AUTOPILOT_2026-12-02.md`.

## Now (updated 3 Dec 2026, 00:00)
- **Phase:** 1, Code complete, nearly done. Submission Wed 16 Dec, 11:59 pm.
- **Scope:** frozen 2 Dec; one owner-approved change on 2 Dec: desktop-first landscape notes (#185, ADR 0113) and a
  varied rich seed (#186, merged).
- **Workflow (owner, option C, 2 Dec):** code through `/cai:ticket` (cai-home `cai:*` agents, Matt
  Pocock's `tdd` as a tool), with the `ship-feature` skill as the NotaLah adapter; `cai:escalator` when a test fails twice. Report through the project's
  `writer` agent and `fyp-standards` skill, `cai:judge` for rubric grading and `cai:verifier` for citations; Markdown
  drafts in `../FYP_Submissions/drafts/`, one `.docx` pass at the end.
- **Models:** orchestrator Opus medium; Opus high for audits and the `.docx` pass; Sonnet builds; Haiku looks up
  (under 100k context). Ticket sessions stop at 75% of the 5-hour window (cai governor).
- **Session rules (owner):** never message old or cold sessions for context (a Haiku agent reads the transcript);
  every session stops the processes, dev servers and browsers it started (by PID or port), leaves Docker Postgres up.

## Phase checklist
| Phase | Window | Exit criterion | Status |
|---|---|---|---|
| 0 Realign | 2 Dec | STATE, SPEC, tech-stack, roadmap merged | done (#178) |
| 1 Code complete | 3-4 Dec | checks and E2E green on main; #185 and #181 merged; tag `v1.0-uat` | 12 of 14 issues closed |
| 2 UAT + meeting #3 | 5-9 Dec | 20+ anonymous UAT forms (students + 1 lecturer, localhost); up to 3 named experts on a deployed copy; results in `testing/uat/`; meeting #3 logged | plan agreed 3 Dec (HANDOVER.md); pack to rework |
| 3 Report | 3-13 Dec | Chapters 1-6 drafted, report-lane issues closed, `.docx` pass done | Ch 4 diagrams merged (#182) |
| 4 Package | 14-16 Dec | CI e2e/mutation made required; deliverables named and checked; submitted | pending |

## Open work at handoff
| Item | Where | State | Next step |
|---|---|---|---|
| #185 desktop viewer, 16:9 default, ADR 0113 | session landscape-viewer, branch `claude/185-landscape-viewer-466171`, commit 7f9fd5f (local only) | checks, tests, build, E2E 9/9 pass; 16:9 note 654x368 -> 1045x588 at 1440x900 | after the 5-hour reset: push, `cai:reviewer`, PR `Closes #185` (push was refused by the cai hook at 79% usage) |
| #181 CI ffmpeg | PR #190 (session ci-ffmpeg) | open, unreviewed, CI pending; the BtbN binary is not actually pinned | pin the build (or checksum), review, CI green, merge |
| #86 UAT pack | session uat-pack, branch `claude/86-uat-pack-949347`, commit b36cdf4 (pushed) | plan, consent, role scripts, results template; `vp run check` passes | review, PR referencing #86, merge; owner dry-runs the scripts |
| Option C + setup fixes | PR #193 | owner confirmed one code ticket at a time and keeping the old `implementer`/`reviewer` agents for now | merge when `verify` is green |
| Ch 4 diagrams second review | 22 of 32 use cases not independently reviewed | merged in #182 | review before the `.docx` pass |

## Session ledger (2 Dec)
| Who (model) | Goal | Outcome |
|---|---|---|
| orchestrator (Opus medium) | realign, Phase 0-1 | this ledger, SPEC, roadmap; merged #145, #178-#180, #182-#184, #188, #189 |
| 3 transcript miners, report inventory, editor fact-find (Haiku) | past decisions, dissertation state, editor capability | `../run-logs/realign_2026-12-02/decisions_digest.md`; Ch 5-6 placeholders; editor supports 16:9, formatting, images |
| spec auditor, setup auditor (Opus) | SPEC.md and tech-stack.md vs IR; agent setup vs cai suite | FR1-33 built; NFR1 3 s met, 300 ms is NFR9 (limitation); option C recommended |
| testers, scribes, reviewer (Sonnet) | baselines, ADRs 0111-0112, review of #178 | server 491+, client 221+, E2E 8/8 |
| ticket sessions (Sonnet) | #173, #145/#175, #176/#177, #146, #186/#187 | merged; sessions archived |
| owner decisions | spec audit, search target, CI advisory, UAT 5 (superseded 3 Dec by 20+ anonymous, ADR 0115), landscape, option C | FR20-33/NFR6-10 confirmed; R41 future work; supervisor verbal OK; FR8 62% |

## Waiting on the user
- Book meeting #3 (week of 7 Dec) with supervisor sign-off of the additions on the agenda; log meetings #2 and #3 on PG Bank.
- Dry-run the UAT role scripts once the pack merges.
