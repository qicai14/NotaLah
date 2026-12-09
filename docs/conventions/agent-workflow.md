# Agent workflow (solo developer, Claude Pro)

The main session orchestrates: it plans with the owner, writes specs and briefs, gates and merges. Hands-on work
(diagnostics, reseeds, fixes, doc edits) goes to subagents (`.claude/agents/`, the `cai` plugin's `cai:*`) or nested
sessions, each with model and effort pinned. The orchestrator, specs, tickets and ADRs run on Opus: at the start of an
orchestrator session, tell the owner if the model is not Opus. Reviewer and judge are different roles: the reviewer
(Sonnet) verifies that the objectives were met and the tasks finished; the judge (Opus) grades quality. Prefer a `cai`
agent or skill over a project duplicate; `writer` and `fyp-standards` are project-only. Other tools (Codex, Copilot,
Antigravity) follow the same `AGENTS.md` files and these conventions.

| Agent | Model | For |
|---|---|---|
| `Explore` | haiku | read-only search of the repo and the `../` workspace |
| `scribe` | haiku (opus for specs, tickets, ADRs) | rewording, status and log edits, issue, PR and commit text |
| `researcher` | haiku | web and library-doc lookups |
| `tester` | haiku | check, tests, build, E2E; reports verbatim |
| `cai:implementer` | sonnet (opus for shared/, migrations, auth, ranking, real-time) | server and logic tickets |
| `frontend` | sonnet | UI issues on the design system |
| `cai:reviewer` | sonnet | every PR: objectives met, tasks finished |
| `security-reviewer` | opus (by exception) | specialist security pass on PRs touching auth, cookies, sharing, uploads, the proxy or CI secrets |
| `reviewer` | sonnet | milestone review of a commit range with `thermo-nuclear-code-quality-review` |
| `writer` | sonnet (opus for .docx syncs) | the dissertation |
| `cai:escalator` | opus | the same test failed twice, or a ticket labelled hard; diagnoses, never edits |
| `cai:judge` | opus | grading quality: report drafts against the marking rubric; a PR only when the owner asks |
| `cai:verifier` | haiku | re-fetching the report's citations and reporting a hit rate |

Workflow (`mattpocock-skills`; `/grill-with-docs`, `/to-spec`, `/to-tickets`, `/improve-codebase-architecture`,
`/handoff` and `/retro` are user-invoked only, so ask the owner to type them):
- New work: `/grilling` or `/grill-with-docs`, then `/to-spec` and `/to-tickets` into GitHub issues.
- Building an issue: one headless ticket session at a time per checkout,
  `claude -p "/cai:ticket <n> --go" --model sonnet --permission-mode auto` (the Skill tool cannot load `/cai:ticket`).
  It stops at an open PR; merging follows [delivery.md](delivery.md). A hard bug: `/diagnosing-bugs`.
- Unattended runs: the `autopilot` skill, only when the owner asks.
- End of a milestone: `reviewer` with `thermo-nuclear-code-quality-review` on the range, then `/retro`.
- Ending a session: the `handover` skill.

Rules:
- One agent per task and per set of files.
- Agents may manage Docker containers; leave the shared Postgres container running.
- The orchestrator archives finished sessions after checking their result and removes their worktrees and branches.
- Quote the owner's words, with a date, before recording anything as their decision; label anything else
  "orchestrator proposal". Read every source the owner names, or say you did not.
- Ponytail reaches coding subagents through `PONYTAIL_SUBAGENT_MATCHER` in `.claude/settings.json`; never also preload
  it with `skills:` (it would inject twice).
- Add a rule only after an agent repeats a mistake, in the narrowest file that covers it.
- Write rules with their reason in plain words, not emphatic caps or MUST/NEVER shouting.
- Context (500k window): the orchestrator keeps the run log current and switches to a fresh session at about 350k.
  Ticket and report sessions past about 300k commit at a clean point, write `HANDOFF.md` and stop. Scope each subagent
  brief to finish within about 100k (Haiku) or 150k (Sonnet). One handoff file and one kickoff prompt.
