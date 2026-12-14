# 0126 - Two-stage search text ranking and no JIT for the search query (11 Dec 2026, changes 0090 and 0112)

- **Context:** keyword and Top search missed the 300 ms NFR9 target at the 10x load seed (SRCH-TC23, p95 742 and
  735 ms). EXPLAIN ANALYZE on a fresh 10x seed (11 Dec): `database` matches 18,274 of 20,000 notes; finding them takes
  about 25 to 57 ms, `ts_rank_cd` on all of them about 470 ms, and JIT compilation about 50 ms per call.
- **Decision (11 Dec, owner's rule: optimise SRCH-TC23 if possible):** `matchNotes` keeps the best
  `searchPrefilterLimit` (1,000) matches by `ts_rank` with normalisation 16, which is cheap, then ranks only those with
  `ts_rank_cd` (normalisation 1, unchanged) and keeps the best 500 as before. The query runs in a transaction with
  `SET LOCAL jit = off`.
- **Effect (informal, same machine, not the official probe):** candidate query 120 to 192 ms (median of 7, four
  queries); guest `/api/search` through supertest p50 134 to 139 ms, p95 140 to 156 ms (20 requests each).
- **Trade-off:** with 1,000 matches or fewer the order is exactly as before. With more, a note outside the prefilter's
  top 1,000 can no longer be a candidate. On the 10x seed the prefilter kept 498 to 500 of the exact top 500 for
  one-word queries, but only about 330 of 500 for a three-word query, because `ts_rank` ignores how close the words are.
  SRCH-TC11, SRCH-TC17 and SRCH-TC18 (NFR3 precision) still pass.
- **Alternatives:** `ts_rank` alone (35 ms, but repeated words stopped ranking higher: SRCH-TC11, TC17 and TC18
  failed); parallel query (the planner put the workers in a sub-plan and it got slower); ranking a capped set of the
  newest matches (changes results more).
- **Reversibility:** High; one CTE and one setting in `server/src/features/search/repository.ts`.
- **Tests:** SRCH-TC10, SRCH-TC11, SRCH-TC17, SRCH-TC18, SRCH-TC22, SRCH-TC23 (the last two timed by the owner).
