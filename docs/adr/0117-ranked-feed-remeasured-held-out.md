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
- **Diagnosis (dev, 552 pairs, from the replay's `--explain`):** share of the ranked top-five score: V 42.2%, E 23.2%,
  R 21.5%, M 13.1%. 1508 of 2760 top-five slots (55%) are another module's notes, every one with V > 0; their score is
  47% V and 6% M. They are mainly two verified notes (intended: FR3, Chapter 2.3.4.7, a verified note outranks a new
  note with no interest match) and the lecturer-authored showcase notes (V 0.5, 12 to 90 h old), all tagged `uat`.
  When the viewer liked a showcase note, the shared `uat` tag gives every showcase note some M. Pairs with neither
  liked note a showcase note (n=342): ranked 2.564 vs newest 2.000. One (n=190): 1.847 vs 1.800. Both (n=20): 1.2 vs
  1.5. That last case is ADR 0115's 15-note result in miniature: a shared generic tag, the lecturer V and recent ages
  outweigh two likes. Checked and not flaws (recorded design choices): lecturer V regardless of topic (V, R, E are
  viewer-independent by design), recency half-life and interest normalisation (Chapter 2.3.4.3, D24), the mean over
  tags (the anti-padding rule, 2.3.4.5). The `uat` tag is a seed artefact. One design-level flaw found: M ignores the
  note's module, the only mandatory controlled topic label.
- **Decision (ticket session, owner away):** no ranking change in this PR. Counting the module in M (spike branch
  `spike/197-module-in-m`, M = (module interest + Σ tag interest)/(1 + tags)) raised dev to A 3.551 vs 1.913, MRR
  0.998 vs 0.722, 483/58/11, partly circularly (the replay's label is the module). It breaks NFR3 on the provisional
  labelled seed (RANK-TC33/34: every note there, memes included, is in one module, so subject-relevant on M alone drops
  from 100% to 0%). Changing that pinned result or its fixture, or the IR M formula, is the owner's decision: #199. The
  held-out partition was therefore run once, with the unchanged ranking, so its before and after are the same run.
- **Results:**

  | Partition | Ranking | Mean A Feed | Mean A Following | MRR Feed | MRR Following | Feed higher / equal / lower |
  | --- | --- | --- | --- | --- | --- | --- |
  | dev | before = after | 2.268 | 1.913 | 0.940 | 0.722 | 229 / 238 / 85 (n = 552) |
  | held-out | before = after (one run, 3 Dec, ranking at 65c4f70) | 2.389 | 1.350 | 0.599 | 0.321 | 254 / 116 / 10 (n = 380) |

  Per module:

  | Partition | Module | Mean A Feed | Mean A Following | MRR Feed | MRR Following | Feed higher / equal / lower |
  | --- | --- | --- | --- | --- | --- | --- |
  | dev | UAT102 | 2.174 | 1.837 | 0.979 | 0.486 | 110 / 119 / 47 |
  | dev | UAT103 | 2.362 | 1.989 | 0.901 | 0.957 | 119 / 119 / 38 |
  | held-out | UAT102 | 1.789 | 0.000 | 0.258 | 0.143 | 190 / 0 / 0 (n = 190) |
  | held-out | UAT103 | 2.989 | 2.700 | 0.939 | 0.499 | 64 / 116 / 10 (n = 190) |

  In held-out UAT102 no note of that module is among the five newest unliked, so newest-first A is 0 for every pair.
  This is a property of that partition's ages and was not inspected further; it inflates the held-out overall figure in
  the ranked list's favour. Ranked MRR for UAT102 is low (0.258); the cause was not diagnosed.

- **Limits:** a replay of simulated respondents, not people; one interest history shape (two likes in one module);
  the module is the relevance label, which the respondents also use. It says nothing about satisfaction, which UAT
  measures. The demo seed's 15 showcase notes are the newest, so newest-first on dev reflects them. The held-out
  partition has no showcase notes, so the dev figure (2.27 against 1.91) is the one closer to the seed UAT
  respondents see. Cold start: a new note with no engagement ranked 28th in the E2E run of E2E-TC9 (both of its new
  notes, on the reset demo seed plus the notes earlier specs publish), so a fresh post is about 28 steps down the
  Feed; future work alongside #199.
- **Alternatives:** keep the ranking and report the loss (ADR 0115's fallback); tune weights to the whole seed (rejected:
  no honest estimate left); a learned ranker (out of scope: the ranking stays a deterministic heuristic).
- **Reversibility:** High: constants in `features/ranking/config.ts` and the seed are data.
- **Tests:** OPS-TC32 to OPS-TC37 (corpus, partitions, metric, guard, held-out seed, replay run); OPS-TC21 to 23 updated; ranking
  tests unchanged.
