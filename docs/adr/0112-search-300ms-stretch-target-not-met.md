# 0112 - Search 300 ms stretch target not met (#78, 2 Dec 2026)

- **Context:** The IR sets NFR1 at 3 s for search. It is met: keyword search p95 is 742 ms at 10x load. The 300 ms
  figure is a later internal stretch target from #78, recorded as NFR9 in `docs/SPEC.md`. ADR 0090 recorded keyword
  and Top search at p95 742 and 735 ms against it (SRCH-TC23). Method: 10x load seed (3,000 users, 20,000 notes),
  sequential probe `load:latency`, 5 warm-up then 100 measured requests, median of three runs, no errors
  (`docs/testing/load/2026-10-29_latency.md`). The cost is `ts_rank_cd` on about 91% of notes, which a seed word
  matches. The p95 at the expected (1x) load was not measured with this probe.
- **Decision (user, 2 Dec):** NFR9 is not met. Keep the implementation and report it as a limitation; do not
  optimise. Scope was frozen on 2 Dec, the figure was measured at 10x the expected load, and ADR 0090 chose no index
  because none removes the cost. Both searches stay under the 3,000 ms limit in SRCH-TC10 and SRCH-TC23, so NFR1 holds.
- **Alternatives:** optimise search, for example by ranking a capped set of the newest matches (about half a day; it
  changes which notes search returns and risks a frozen build).
- **Reversibility:** High; a report wording change, with no code change.
- **Tests:** SRCH-TC22, SRCH-TC23 (both map to NFR9).
