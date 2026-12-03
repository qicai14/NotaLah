# 0117 - Ranked feed re-measured on a realistic seed with a held-out partition (#197, 3 Dec 2026)

- **Context:** the 3 Dec replay on the 15-note UAT seed (ADR 0115) found fewer matching notes in the ranked Feed than
  in the newest-first Following list (1.30 against 1.50). The seed was too small to say whether the heuristic or the
  seed was at fault. Owner decision 3 Dec: build a realistic seed, diagnose, fix genuine flaws only, and report the
  result on data not used while changing the ranking.
- **Seed (fixed before any measurement):** deterministic, `server/src/scripts/uat/corpus.ts` (mulberry32, one fixed
  seed per partition, no clock). Dev = the demo seed: the 15 showcase notes (0 to 4 days old) plus 57 generated notes
  by the same four authors (4 to 42 days old), 71 published. Held-out: 60 generated notes 6 hours to 42 days old by four
  other accounts (one approved lecturer, three students), with disjoint title wordings, loaded only by the replay, never
  into the demo database. Each partition has 30 peer students of its own who like (70% of notes 0 to 5, 20% 6 to 9,
  10% 10 to 30), comment (0 to 6, skewed to 0) and, for the lecturer, Super Like about 10% of notes. Hashtags are 1 to 3
  subjects from a 12-subject pool per module, about a third with a module-wide tag.
- **Metric (fixed before any measurement):** `vp run server#uat:replay -- <dev|heldout>`. For every unordered pair of
  published notes in each of the two modules the student card offers (UAT102-3-2, UAT103-3-2), a fresh student who
  follows the partition's authors opens and likes both notes. With one asOf for all pairs, the two liked notes are
  dropped from the Feed and from Following; A = notes of the pair's module among the first five remaining, B =
  reciprocal rank of the first remaining note of that module (0 if none). Reported: mean A and mean B (MRR) per list,
  and the count of pairs where the Feed is higher, equal or lower on A.
- **Held-out procedure (committed before any held-out run):** weights and code change on the dev partition only. The
  held-out replay is run only after the change is frozen and committed, once with the pre-change ranking files
  (checked out from the commit before the change) and once with the final ones, with `--summary` (no per-note
  output). Both numbers are reported here whatever they show; nothing is changed after seeing them.
- **Diagnosis (dev):** TBD
- **Decision:** TBD
- **Results:**

  | Partition | Ranking | Mean A Feed | Mean A Following | MRR Feed | MRR Following | Feed higher / equal / lower |
  | --- | --- | --- | --- | --- | --- | --- |
  | dev | before | 2.268 | 1.913 | 0.940 | 0.722 | 229 / 238 / 85 (n = 552) |
  | dev | after | | | | | |
  | held-out | before | | | | | |
  | held-out | after | | | | | |

- **Limits:** a replay of simulated respondents, not people; one interest history shape (two likes in one module);
  the module is the relevance label, which the respondents also use. It says nothing about satisfaction, which UAT
  measures.
- **Alternatives:** keep the ranking and report the loss (ADR 0115's fallback); tune weights to the whole seed (rejected:
  no honest estimate left); a learned ranker (out of scope: the ranking stays a deterministic heuristic).
- **Reversibility:** High: constants in `features/ranking/config.ts` and the seed are data.
- **Tests:** TBD
