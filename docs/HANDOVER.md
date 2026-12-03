# Handover: 3 Dec 2026, 00:00 (orchestrator 2 Dec -> next orchestrator)

Read [STATE.md](STATE.md) first (live ledger, open work table), then [PLAN.md](PLAN.md) (roadmap and gates) and
[SPEC.md](SPEC.md) (requirements vs code). Why the handoff now: this orchestrator's context reached about 76% of its
400k window, and the 5-hour usage window was at 80% (reset 02:20 MYT, 3 Dec).

## State of `main` (42e4351)
- Merged 2 Dec: #178 (realign docs), #179 (#173 advisories), #145 (demo logins), #180 (#175 `vp run demo:reset`),
  #183 (#176 E2E-TC4), #184 (#177 CLI-TC104), #182 (#146 Ch 4: 32 use cases, 64 Mermaid diagrams), #188 (#186 varied
  rich seed: 15 notes, 11 at 16:9), #189 (#187 editor tool tests). #110 closed. 37 merged remote branches deleted.
- `vp run check` green on main; owner ran `vp run demo:reset` on 2 Dec after #188.
- ADRs: 0111 (UAT five participants, superseded 3 Dec), 0112 (300 ms search stretch not met; IR NFR1 3 s met); 0113 reserved by #185; 0114 reserved by #190 (ffmpeg pin); 0115 reserved for the 3 Dec UAT plan (supersedes 0111); 0116 expert deployment on Render free tier (changes D82; PR chore/expert-deploy-prep). Next free: 0117.

## First moves for the next orchestrator (in order)
1. Check `get_usage`; start ticket work only under 75% of the 5-hour window.
2. Finish Phase 1 (STATE.md "Open work"): #185 (push 7f9fd5f, review, PR, merge), #190 (#181: pin the BtbN build, review, merge),
   UAT pack (b36cdf4: review, PR referencing #86, merge). Message the existing sessions landscape-viewer, ci-ffmpeg and uat-pack
   (they are linked to the old orchestrator; if unreachable, start fresh sessions from their branches). Then tag `v1.0-uat`.
3. One PR "workflow: option C" (owner approved 2 Dec), from the setup audit:
   - `/cai:ticket` is the single entry point; slim `.claude/skills/ship-feature/SKILL.md` into the NotaLah adapter that ticket's
     build, test and PR steps call: worktree + `notalah_test_<short>` DB, records (TC rows, ADR, PLAN, Ch 4.3 data dictionary),
     security-reviewer and no-comments, 5x flake check, browser pass, branch naming `<type>/<issue#>-<slug>` as a documented
     override, `Touches:` line in the issue template.
   - Leftovers become issues (replace "File no issues yourself"); five-field report at the end; escalate to `cai:escalator`
     when the same test fails twice; close browsers and free ports 4000/5173; branch clean-up with `git branch -d` and GitHub
     delete-on-merge instead of `-D` / `push --delete` (the cai git guard blocks those).
   - `.claude/skills/autopilot/SKILL.md`: wrap up at 75%, clean-up step in Stop. `docs/STATE.md` and
     `docs/conventions/agent-workflow.md` wording; add cai:escalator, judge (Phase 3 rubric grading), verifier (citations).
   - `HANDOFF.md` in `.gitignore`; remove merged worktrees under `.claude/worktrees/`; enable `humanizer` at project scope
     now, `ponytail` after #185 merges.
   - Do not update the cai plugin or loosen hooks before 16 Dec (approval gates would stall runs).
4. Phase 3 report lane, alongside UAT: writer sessions for #106, #107, #147-#149 (Ch 1-3), a second review of the 22 unreviewed
   Ch 4 use cases, Ch 5-6 drafts; `cai:judge` against the rubric. `.docx` pass 11-13 Dec (Opus high, per chapter).

## Known issues
- Ticket sessions stop at 75% usage (cai governor) and the cai hook refuses pushes then; plan work after resets.
- Auto mode denies agents running `demo:reset` against a real DB: the owner runs it.
- Git Bash worktrees made by subagents cannot commit (shared `core.hooksPath` points at the main checkout's shim);
  desktop ticket sessions commit fine.
- CI: the apt ffmpeg install times out (fixed by #190 once merged). `crap` job can be cancelled by PR edits; re-run.
- A `frontend` subagent once never reported back; if a session idles over 20 minutes mid-task, nudge it.

## Owner decisions on 2 Dec (also in STATE.md and memory)
Scope frozen; FR20-FR33 and NFR6-NFR10 numbers confirmed; FR31-33 numbered; R41 cut to future work; supervisor verbal OK on
additions (no written record); FR8 = 62% (20); NFR1 3 s met, 300 ms is NFR9 limitation; CI e2e/mutation advisory until
Phase 4; UAT P1-P3 students, P4 lecturer, P5 student as admin, anonymised; desktop-first landscape notes; option C.

## Added 3 Dec: testing, deployment and questionnaire decisions (owner)
Full text: `../run-logs/realign_2026-12-02/handoff-2026-12-03.md` (sections "FINAL owner decision" and "Questionnaire design").
- Testing = automated (unit, integration, E2E; done) + performance (done) + one anonymous UAT round: 20+ students and
  1 lecturer, 5-10 min each on the owner's localhost with the owner present, then one short Google Form (consent,
  demographics/role, task completion, ranked vs chronological relevancy and satisfaction, SUS, NFR4, one comment).
  Model the form on Jennifer Chok's UAT form and standard SUS. Moderated timed sessions and expert-review method dropped.
- 3 disclosed experts (optional if not confirmed by ~6 Dec), thanked with consent: test a deployed copy in their own
  time with lecturer accounts; separate short form (SUS + 3-4 teaching-use questions + comments).
- Deployment for the experts only: free tier, timebox 3-4 Dec, base `render.yaml` and the #120 note, new ADR 0116 (changes
  D82), security-reviewer pass, AI caps on; fallback: experts test on localhost.
- Rework the UAT pack (#86, branch `claude/86-uat-pack-949347`) to this plan.
- Report references to use in Phase 3: structure template in `FYP_Resources/FYP_Pack/3.0_TEMPLATES_FOR_FINAL_DOCUMENTATION/`,
  lecture transcripts `FYP_Pack/Personal/Lectures/` (Ch 6 critical evaluation vs 3 similar systems), supervisor notes
  `FYP_Pack/Personal/Supervisor/` (IR meet-1: relevancy and satisfaction scores mandatory in Ch 5); the second-marker
  debrief is only an .mp4 and needs a transcript first.
- Commit hook fix: `vp install` in the failing checkout regenerates the `vp` shim (the shared hooksPath was not the cause).
