# Working on NotaLah with AI agents: owner steps

Rules for agents live in `AGENTS.md` and [../conventions/agent-workflow.md](../conventions/agent-workflow.md). This
file holds only what the owner does by hand.

## Starting and ending a session
1. Open the session in `FYP_Project/` (the git repo), not the parent folder.
2. Paste the prompt from `run-logs/KICKOFF_next_session.md`; it points to [../HANDOVER.md](../HANDOVER.md).
3. To end: say "handover". The `handover` skill updates HANDOVER and PLAN, records decisions as ADRs, then asks you to
   type `/handoff` and saves the next kickoff prompt.

Other tools (Codex, Copilot, Antigravity) read `AGENTS.md` on their own. Use them for second-opinion reviews or
one-off checks, on their own branch, never pushing to `main`.

## Commands only you can type
These are user-invoked: an agent cannot start them.
- `/grill-with-docs` or `/grilling` on an idea, then `/to-spec` and `/to-tickets` to publish GitHub issues.
- `/handoff` at the end of a session; `/retro` after a milestone.
- `/improve-codebase-architecture` for refactor candidates; accepted ones become issues through `/to-tickets`.
- `/cai:ticket <n>` starts one ticket session; the orchestrator normally runs it headless.

## Unattended runs
Say "autopilot until <time>". It takes only issues labelled `ready-for-agent` and logs its decisions for you to review.
