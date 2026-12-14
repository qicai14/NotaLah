# Architecture and scope decisions

One file per decision, `NNNN-short-title.md`, numbered after the highest file here (D1-D83 live in
[`../DECISIONS.md`](../DECISIONS.md), frozen on 25 Oct 2026). A new file per decision means parallel branches never
conflict on a shared log. If two open branches pick the same number, the one that merges second renumbers.

Template:

```markdown
# NNNN - Title (R-item or issue #, date)

- **Context:** why a decision was needed.
- **Decision:** what was chosen (say "user" when the user decided).
- **Alternatives:** what else was considered and why not.
- **Reversibility:** High / Medium / Low, and what undoing it takes.
- **Tests:** TC IDs, if any.
```

Architecture overview (summaries that link the D-entries and the code): [0101](0101-pnpm-monorepo-on-vite-plus.md) toolchain,
[0102](0102-three-tier-rest-api-with-socket-io.md) tiers, [0103](0103-plain-sql-migrations-with-dbmate.md) database,
[0104](0104-jwt-cookie-with-csrf-header.md) auth, [0105](0105-deterministic-feed-ranking-heuristic.md) ranking,
[0106](0106-slide-note-deck-schema-in-shared.md) deck schema, [0107](0107-ai-assistant-optional-and-bounded.md) AI,
[0108](0108-local-first-demo-deploy-optional.md) local-first deployment,
[0109](0109-note-anchored-messaging.md) messaging,
[0110](0110-dependency-cruiser-architecture-rules.md) dependency rules.

Late decisions: [0111](0111-uat-participants-raised-to-five.md) UAT participants raised to five (supersedes the count
in 0098), [0112](0112-search-300ms-stretch-target-not-met.md) search 300 ms stretch target (NFR9) not met,
[0113](0113-desktop-centric-landscape-default.md) desktop-centric notes, 16:9 by default,
[0114](0114-checksum-pinned-static-ffmpeg-in-ci.md) checksum-pinned ffmpeg in CI,
[0115](0115-uat-anonymous-round-and-expert-review.md) anonymous UAT round and expert review (supersedes 0111),
[0116](0116-expert-deployment-free-tier.md) free timeboxed expert deployment (changes D82),
[0117](0117-ranked-feed-remeasured-held-out.md) ranked feed re-measured on a realistic seed with a held-out partition,
[0118](0118-uat-analysis-descriptive-comparison.md) UAT ranked-feed comparison reported as measured, no significance test,
[0119](0119-brand-scope-landing-and-logo.md) brand mark and Fable-style landing, scoped to Welcome and the logo,
[0120](0120-faculty-catalogue-and-varied-seed.md) module catalogue across faculties and a varied seed,
[0121](0121-editor-hashtag-suggestions-music-browse.md) editor hashtag suggestions, music browsing, no code language picker,
[0122](0122-app-wide-fable-theme.md) app-wide Fable theme, cream light and forest-green dark (changes 0095, widens 0119),
[0123](0123-plain-email-and-lecturer-faculty.md) plain Email labels; lecturers choose a faculty (FR34),
[0124](0124-seed-demo-content-on-expert-deployment.md) seed demo content on the expert deployment (amends 0116),
[0125](0125-one-standard-demo-uat-password.md) one standard demo and UAT password (extends 0124),
<<<<<<< HEAD
[0126](0126-mermaid-12-scripted-diagram-renders.md) diagrams rendered by script with Mermaid 12.
=======
[0126](0126-two-stage-search-ranking.md) two-stage search text ranking and no JIT for the search query (changes 0090, 0112).
>>>>>>> origin/main
