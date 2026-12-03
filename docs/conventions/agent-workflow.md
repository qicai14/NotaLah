# Agent workflow (solo developer, Claude Pro)

The main session orchestrates: it plans with the user, writes specs, reviews and decides. Subagents (`.claude/agents/`
and the `cai` plugin's `cai:*`) do the work; give each the model and effort its task needs, and save usage by running fewer at once. Other tools (Codex, Copilot, Antigravity) follow the same
`AGENTS.md` files and these conventions, usually for reviews or one-off checks.

| Agent | Model | For |
|---|---|---|
| `Explore` | haiku | read-only search of the repo and the `../` workspace |
| `scribe` | haiku | rewording, status and log edits, issue, PR and commit text |
| `researcher` | haiku | web and library-doc lookups (agent-browser, Context7) |
| `tester` | haiku | check, tests, build, E2E; reports verbatim |
| `cai:implementer` | sonnet (opus for auth, ranking, real-time) | server and logic tickets |
| `frontend` | sonnet | UI issues on the design system |
| `cai:reviewer` | sonnet | every PR |
| `security-reviewer` | opus | PRs touching auth, cookies, sharing, uploads, the proxy or CI secrets |
| `writer` | sonnet (opus for the final .docx pass) | report drafts in `../FYP_Submissions/drafts/` |
| `cai:escalator` | opus | the same test failed twice, or a ticket labelled hard; diagnoses, never edits |
| `cai:judge` | opus | Phase 3: grading report drafts against the marking rubric |
| `cai:verifier` | haiku | re-fetching the report's citations and reporting a hit rate |

Work flow (plugin `mattpocock-skills`; these slash commands are user-invoked only, so ask the user to type them):
- New work: `/grill-with-docs` or `/grilling`, then `/to-spec` and `/to-tickets` into GitHub issues.
- Building an issue: `/cai:ticket <n>` (user-invoked) in a ticket session, with the `ship-feature` skill as the
  NotaLah adapter; the orchestrator merges. A hard bug: `/diagnosing-bugs`. Unattended runs: `autopilot`, only when
  the user asks.
- End of a milestone: the project's `reviewer` with the `thermo-nuclear-code-quality-review` skill on the range, then `/retro`.
- Periodically: `/improve-codebase-architecture`; accepted candidates become issues.
- Ending a session: the `handover` skill (the user types `/handoff` for the kickoff).

Lean code is enforced on coding agents by the ponytail hook (`PONYTAIL_SUBAGENT_MATCHER` in `.claude/settings.json`).
Add a rule to an `AGENTS.md` or a conventions file only after an agent repeats a mistake, and put it in the narrowest
file that covers it.

Rules from past runs:
- Quote the owner's words before recording something as their decision; label anything else as a proposal.
- Read every source the owner names, or say you could not.
- Fix a recurring blocker's root cause in the first hour. Example: `core.hooksPath` turned absolute again on 3 and 4 Dec;
  root cause found 4 Dec: `vp install` rewrites it to the absolute path; reset with
  `git config core.hooksPath .vite-hooks/_`.
- Batch all questions and fill-in fields, with plain definitions, before the owner leaves.
- Context (500k window, autocompact at about 93%): the orchestrator keeps the run log current as the running handoff and
  switches to a fresh session at about 350k. Ticket and report sessions finish the task; past about 300k they commit at
  a clean point, write `HANDOFF.md` and stop. Subagents have no threshold, but each brief is scoped to finish within about
  100k (Haiku) or 150k (Sonnet); split bigger work. One handoff file and one kickoff prompt.
