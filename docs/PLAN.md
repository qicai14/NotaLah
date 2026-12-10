# FYP Part II roadmap: 2 Dec to submission

Submission: **Wed 16 Dec 2026, before 11:59 pm**: the Word document, a zip of the source code, and at least 6 meeting log sheets (3 IR meetings last semester and 3 FYP meetings this semester). Presentation: in person, from the week of 4 Jan 2027. Live state: [HANDOVER.md](HANDOVER.md).

**Where we are (7 Dec 2026):** Phase 1 done; Phase 2 (UAT, #86) and the expert review pending; Phase 3 (report) in progress; `v1.0-uat` marks Phase 1 (da7c06c); `v1.1-uat` marks the themed build (7b7e4ab); #200 is fixed (#224). Handover: [HANDOVER.md](HANDOVER.md).

Requirements and scope changes: [SPEC.md](SPEC.md). Work items are GitHub issues; this file holds phases, gates and
dates. History: `sprints/`, `DECISIONS.md`, `adr/`.

## Endpoint
On 16 Dec:
- **Code:** a frozen, green `main` that runs locally from a clean clone.
- **UAT:** one anonymous round, 20+ students and 1 lecturer on localhost, plus up to 3 named experts on a deployed copy (ADR 0115, supersedes 0111).
- **Report:** Chapters 1-6 complete in the `.docx`, with every scope change against the IR justified, Chapter 5 evidence (25 screenshots and 3 code snippets (targets), unit test and UAT tables) and Chapter 6.
- **Submission files:** named according to the `fyp-standards` skill.

```mermaid
gantt
  title Roadmap to submission
  dateFormat YYYY-MM-DD
  axisFormat %d %b
  todayMarker on
  section Code
  P0 Realign                      :p0, 2026-12-02, 1d
  P1 Code complete + freeze       :p1, 2026-12-03, 2d
  section UAT
  P2 UAT round and experts             :p2, 2026-12-05, 5d
  Meeting 3 (interim UAT results) :milestone, 2026-12-11, 0d
  section Report
  P3a Ch 1-3 fixes                :r1, 2026-12-03, 4d
  P3b Ch 4 diagrams + text        :r2, 2026-12-03, 5d
  P3c Ch 5-6 drafts               :r3, 2026-12-07, 5d
  P3d .docx pass (Opus high)      :r4, 2026-12-11, 3d
  section Submit
  P4 Package + buffer             :p4, 2026-12-14, 2d
  Submission                      :milestone, 2026-12-16, 0d
```

## Phase 0: Realign (2 Dec)
- **Gate:** HANDOVER.md, SPEC.md, tech-stack.md and this roadmap are merged, and the user's open decisions are answered.
- **Steps:**
  - mine past decisions (`../run-logs/realign_2026-12-02/decisions_digest.md`)
  - get a test baseline on `main`
  - run the spec audit against the IR
  - file a Phase 1 issue for each gap

## Phase 1: Code complete (3-4 Dec) - done
- **Gate:** the following all pass on `main`:
  - `vp run check`
  - the shared, client and server tests
  - the build
  - E2E
  
  The UAT seed then loads and the demo logins work from a clean database on Windows, and the app is tagged `v1.0-uat`.
- **Steps, one `/cai:ticket` session each and at most 2 in parallel on files that don't overlap:**
  - The local demo path: fix `db:up` and `UAT_RESET_DATABASE` in PowerShell, and fix the empty feed; seed about 10 posts.
  - PR #145 demo logins (`role123` format): rebase, review, merge.
  - #173 dependency advisories.
  - Any IR requirement the spec audit finds broken or unbuilt.
  - Search 300 ms stretch target (NFR9): reported as a limitation (ADR 0112); no code change.
  - Filed issues: #145, #175, #173, #176, #177.
- **Out:** new features. Housekeeping such as stale branches, worktrees and #110 is a short orchestrator task.

## Phase 2: UAT and meeting #3 (5-9 Dec) - pending (#86)
- **Gate:** 20+ anonymous UAT responses (students and 1 lecturer; 5-10 min hands-on on the owner's localhost, then
  one short Google Form with SUS and ranked vs chronological relevancy and satisfaction); up to 3 named experts test a
  deployed copy (deployed 3-4 Dec, ADR 0116) and fill a short expert form; results in `testing/uat/` (#86).
- **Feed re-measured before UAT (#197, ADR 0117):** realistic ~71-note demo seed and a held-out partition; replay
  ranked 2.27 vs newest-first 1.91 (dev), 2.39 vs 1.35 (held-out, inflated by one module, see the ADR); ranking unchanged, module-in-M left to the owner (#199).
- **Editor UX fixes (#210, ADR 0121):** hashtag suggestions, browsable music picker, code language dropdown removed.
- **Local-first optional services (#237):** README "Optional services" table, local OpenAI-compatible AI endpoint documented and request-shape tested (AI-TC58), inline "not configured" notices in the client.
- **Meeting #3** (11 Dec, the 3rd FYP meeting and the 6th overall): demo and interim UAT results; logged on PG Bank.

## Phase 3: Report (3-13 Dec, alongside Phases 1 and 2) - in progress
All drafts are Markdown in `../FYP_Submissions/drafts/`, written by the project's `writer` agent with `fyp-standards`.
- **3a, Ch 1-3:**
  - #106: meeting #1 feedback (Ch 2 technology appraisal, Ch 3 survey analysis, APA)
  - #107: FR19+ numbers and justifications
  - #147: sprint length contradiction
  - #148: reference corrections
  - #149: weak rows
  - #150: second-marker fixes
- **3b, Ch 4:**
  - meeting #2: one activity diagram per use case, each matched to a sequence diagram (about 20+ each, as Mermaid)
  - #146: fix Figs 91-95 and Table 12 to match the built auth and messaging
  - a paragraph under every diagram
  - regenerate `CHAPTER4.md`
  - the user renders the PNGs
- **3c, Ch 5-6:**
  - 25 screenshots (from `docs/screenshots/`)
  - 3 code snippets (`docs/code-snippets/`)
  - unit test tables from the evidence pipeline (#83)
  - UAT results (after Phase 2)
  - Ch 6 from `chapter6/limitations.md`
- **3d, `.docx` pass (11-13 Dec):** one Opus-high `writer` session moves the drafts into the `.docx`. The `.docx` in `FYP_Submissions` is the only copy that gets edited.

## Phase 4: Package (14-16 Dec)
- Polish and test pass first: make the e2e and mutation CI jobs required (advisory until then, owner 2 Dec), then a
  final full run on a clean clone.
- **Gate:** the deliverables are named and checked against `fyp-standards`:
  - cover page fields
  - the source zip without `node_modules` or `.env`
  - at least 6 meeting log sheets (3 IR, 3 FYP)
  - the poster and video only if still required
  
  Submit before 16 Dec, 11:59 pm; the 15th-16th is buffer.

## Owner actions
| Action | By |
|---|---|
| Answer the Phase 0 decisions | 2 Dec |
| Recruit 4 peers, book the lecturer | 4 Dec |
| Book meeting #3; log meetings #2 and #3 on PG Bank | 11 Dec |
| Render the Mermaid PNGs | 10 Dec |
| Final read of the `.docx`; submit | 15-16 Dec |
