# Delivery: branches, commits, PRs, reviews, decisions

- Work comes from GitHub issues. One issue, one branch `<type>/<issue#>-<slug>` (`feat`, `fix`, `chore`, `docs`),
  one PR whose body says `Closes #<issue>`. This name overrides `/cai:ticket`'s `<issue#>-<slug>`. Never commit to `main`.
- Lean change: the smallest diff that fully solves the issue; no speculative options or abstractions.
- Before opening or merging a PR: merge `origin/main` into the branch, resolve conflicts there, and run
  `vp run check`, `vp run -r test`, `vp run -r build`.
- Commits: subject under ~60 characters, a body with what and why, no AI attribution lines.
- Pre-commit hook: `vp install` rewrites `core.hooksPath` to an absolute path and breaks it. In the main checkout reset
  it with `git config core.hooksPath .vite-hooks/_`; in a worktree run `vp run check` by hand, then commit with `--no-verify`.
- Reviews read a PR with `gh pr diff` and `gh pr view` only: never `git checkout`, `git switch` or `gh pr checkout` in
  a worktree another agent uses. Every review also checks the public-repo rule in `AGENTS.md`.
- Merging: ticket sessions stop at an open PR. The orchestrator squash-merges (`gh pr merge <n> --squash`) when CI is
  green, a fresh Sonnet reviewer (`gh pr diff` only) passes, and the owner or the run's kickoff allowed merging;
  otherwise it hands the owner that command. The reviewer checks that the objectives were met and the tasks finished.
  An Opus judge grades quality only where the owner asks for it. If `gh pr diff` exceeds GitHub's 20,000-line limit,
  the reviewer reads `gh api repos/qicai14/NotaLah/pulls/<n>/files --paginate` or a read-only
  `git diff origin/main...<branch>`, still with no checkout.
- Decisions: one file per decision in [`../adr/`](../adr/README.md) (D1-D83 are in `../DECISIONS.md`, frozen).
- In the same PR: test-case rows for new tests ([testing.md](testing.md)), the Chapter 4.3 data dictionary for schema
  changes, and a Mermaid source update when a documented flow changes.
- Questions only the user can answer go in [`../OPEN_QUESTIONS.md`](../OPEN_QUESTIONS.md).
