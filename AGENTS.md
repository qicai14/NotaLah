# NotaLah

A peer-to-peer academic note platform (an APU final-year project): a vertical feed ranked by a deterministic heuristic,
subject search, a slide-note editor and note-anchored messaging. It runs locally for the demo and submission.

- pnpm monorepo driven by Vite+: use `vp`, never npm or npx (`vp run dev`, `vp run check`, `vp run -r test`,
  `vp run -r build`; server tests only through `vp run server#test`). Postgres runs in Docker (`vp run db:up`).
- Never read or print `.env` (it holds real keys); check a key with `grep -c '^KEY=' .env`.
- This repo is public: commits, docs, PRs and issues carry no password values, deploy URL, non-seed emails or names of
  testers and experts. Those stay in `../run-logs/` or `../FYP_Submissions/`.
- Prose (docs, report, PR text) uses UK English spelling (organise, behaviour, colour, centre, visualisation). Quoted titles, reference entries, code identifiers and product names stay as written.

## Layout
`client/` React app; `server/` Express API, Socket.io, migrations; `shared/` deck schema and design data; `docs/`
design docs, decisions, test cases, report sources; `../FYP_Submissions/` the dissertation; `../FYP_Resources/` IR and references.

## References
- Before adding, cutting or changing a feature, or touching the stack or AI use: [docs/conventions/project-rules.md](docs/conventions/project-rules.md)
- When committing, branching, opening, reviewing or merging a PR, or recording a decision: [docs/conventions/delivery.md](docs/conventions/delivery.md)
- When writing or running tests, or logging in as a demo account: [docs/conventions/testing.md](docs/conventions/testing.md)
- When planning work or delegating to subagents: [docs/conventions/agent-workflow.md](docs/conventions/agent-workflow.md)
- Current state and what's next: [docs/HANDOVER.md](docs/HANDOVER.md); every other doc: [docs/README.md](docs/README.md)

## Agent skills
- Code tickets: `/cai:ticket <n>` is the single entry point; load the `ship-feature` skill (the NotaLah adapter) before its start step.
- Issue tracker: GitHub Issues on `qicai14/NotaLah` via `gh`, see `docs/agents/issue-tracker.md`. Triage labels: the default five, see `docs/agents/triage-labels.md`. Domain docs: single-context, see `docs/agents/domain.md`.
