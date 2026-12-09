# UAT results (#86)

**All figures are provisional until withdrawal closes on 11 Dec 2026.** Filled in from the cleaned
[respondents](respondents.csv) and [experts](experts.csv) files by [analyse.py](../analyse.py) (`python analyse.py`;
`--charts` writes the PNGs outside the repo). The [template](../results-template.md) is unchanged. Self-reported,
convenience sample, researcher present and facilitating the whole class at once (a rundown, then answers to questions about
navigation and what some buttons do; no count kept). The database was reset between testers; some respondents shared one
UAT account and run, but each filled in their own form. Each respondent filled in the Google Form themselves, on their own device, during the session. `sessions.csv` is empty by design (no per-person log), so the
session-matching step was skipped and the first-list order comes from D1. Commit tested: ba21123 (main on 8 Dec; the class ran on the researcher's laptop at localhost, the expert used the deployed copy).
Sessions: 8 Dec 2026, 26 form submissions, 2:46:05 pm to 3:47:09 pm (GMT+8). Expert form: 7 Dec 2026.

## Respondents

| Role | Count | First and last submission | Programmes and years | Age groups | Gender |
| --- | --- | --- | --- | --- | --- |
| Student | 21 | 14:46:05 to 15:37:23 | CS 5, IT 5, Cyber Security 4, SE 3, AI 3, Data Science 1; Year 1 7, Year 2 7, Year 3 or above 7 | 18 to 22: 20; 23 to 28: 1 | Female 9, Male 6, Prefer not to say 6 |
| Lecturer | 0 | not applicable | not applicable | not applicable | not applicable |
| Educators (tutors) using the lecturer card | 2 | 15:40:33 to 15:41:43 | Computing 2; Postgraduate 1, Not a student 1 | 23 to 28: 2 | Female 1, Prefer not to say 1 |
| Student acting as administrator | 3 | 15:42:51 to 15:47:09 | IT 3; Postgraduate 2, Year 3 or above 1 | 23 to 28: 3 | Female 1, Prefer not to say 2 |
| All | 26 | | | 18 to 22: 20; 23 to 28: 6 | Female 11, Male 6, Prefer not to say 9 |

## Task completion (self-reported)

Format: without help / with help / not done / not tried. No sessions.csv, so no comparison with a facilitator record.

| TC ID | Test description | Actual outcome | Rate (without help / tried) | Pass/Fail (90%) |
| --- | --- | --- | --- | --- |
| UAT-S1 | Register, log in, complete the profile | 21 / 0 / 0 / 0 | 100.0% (n=21) | Pass |
| UAT-S2 | Create, save as draft and publish a note | 20 / 1 / 0 / 0 | 95.2% (n=21) | Pass |
| UAT-S3 | Browse both feeds and comment | 21 / 0 / 0 / 0 | 100.0% (n=21) | Pass |
| UAT-S4 | Find notes by module code and hashtag | 21 / 0 / 0 / 0 | 100.0% (n=21) | Pass |
| UAT-S5 | Message the author of a note | 19 / 2 / 0 / 0 | 90.5% (n=21) | Pass |
| UAT-L1 | Register as a lecturer, log in after approval | 1 / 1 / 0 / 0 | 50.0% (n=2) | Fail (n=2) |
| UAT-L2 | Super Like a student note | 2 / 0 / 0 / 0 | 100.0% (n=2) | Pass (n=2) |
| UAT-L3 | Comment on a student note | 2 / 0 / 0 / 0 | 100.0% (n=2) | Pass (n=2) |
| UAT-L4 | Filter to lecturer content | 2 / 0 / 0 / 0 | 100.0% (n=2) | Pass (n=2) |
| UAT-L5 | Report a note | 2 / 0 / 0 / 0 | 100.0% (n=2) | Pass (n=2) |
| S3L | Browse both feeds (lecturer card; reported with UAT-S3) | 2 / 0 / 0 / 0 | 100.0% (n=2) | Pass (n=2) |
| UAT-A1 | Approve and reject applications | 3 / 0 / 0 / 0 | 100.0% (n=3) | Pass (n=3) |
| UAT-A2 | Resolve three reported notes | 2 / 1 / 0 / 0 | 66.7% (n=3) | Fail (n=3) |
| UAT-A3 | Restrict and reinstate a user | 2 / 1 / 0 / 0 | 66.7% (n=3) | Fail (n=3) |

Overall: 120 without help of 126 tried = 95.2% (target 90%). Lecturer-card rows are educators (tutors), not lecturers.
Lecturer and administrator tasks rest on 2 and 3 respondents, so one answer moves them by 33 to 50 points.

## Ranked feed against newest first (mandatory Chapter 5 metric)

Student and educator rows (n=23); administrator rows skip section D. No count above 5, so no data-error rows.

| Measure | Ranked (Feed) | Chronological (Following) | Difference | Respondents higher / equal / lower for ranked |
| --- | --- | --- | --- | --- |
| Relevancy score (% of first five unliked on topic) | 45.2% (mean count 2.26, SD 1.01) | 38.3% (mean count 1.91, SD 0.79) | +7.0 points | 9 / 9 / 5; sign test p=0.424 |
| Share of the three findable topic notes shown (%) | not computed (no definition in analysis.md) | not computed | | |
| Relevance rating, mean (1 to 5) | 4.52 (SD 0.59) | 4.22 (SD 0.74) | +0.30 | 9 / 8 / 6; p=0.607 |
| Satisfaction score, mean (1 to 5) | 4.26 (SD 0.54) | 4.35 (SD 0.65) | -0.09 | 3 / 15 / 5; p=0.727 |
| Preferred list (count) | Feed 18 (78%) | Following 3 (13%) | no preference: 2 | |

No difference is statistically significant (two-sided sign test, small sample). Split by D1:

| First list seen | n | Relevancy count ranked / chrono | Relevance ranked / chrono | Satisfaction ranked / chrono |
| --- | --- | --- | --- | --- |
| Feed first | 12 | 2.25 / 2.00 | 4.50 / 4.17 | 4.17 / 4.33 |
| Following first | 11 | 2.27 / 1.82 | 4.55 / 4.27 | 4.36 / 4.36 |

Every Feed-first respondent used the OS topic and every Following-first respondent used Agile, so the order split cannot separate order effects from topic effects.

For comparison only, the replay gave 2.27 against 1.91 (analysis.md).

## Acceptance ratings (1 to 5)

| Item | n | Mean | % rating 4 or 5 |
| --- | --- | --- | --- |
| Objectives Met (E1) | 26 | 4.46 | 88.5 |
| Performance (E2) | 26 | 4.46 | 92.3 |
| Security (E3) | 26 | 4.46 | 92.3 |
| Error-Free (E4) | 26 | 4.65 | 100.0 |
| Slide feed useful (E5) | 26 | 4.46 | 92.3 |
| Verification and explanation help trust (E6) | 26 | 4.23 | 92.3 |

## System Usability Scale

| Group | n | Mean | Standard deviation | Minimum | Maximum | Target |
| --- | --- | --- | --- | --- | --- | --- |
| UAT respondents | 26 | 89.9 | 3.97 | 80 | 100 | Mean at least 80: met; 21.9 above the 68 average (Lewis & Sauro, 2018) |
| Experts | 1 | 60.0 | not defined (n=1) | 60 | 60 | reported separately |

Students only: n=21, mean 90.0, SD 3.62. Sample SD. All 26 scored 80 or more.

## NFR4: study apps

("5 or more" counted as 5, so the G1 median is a lower bound.)

| Measure | Result | Target |
| --- | --- | --- |
| Respondents using 3 or more apps today (G1) | 13 of 26 (50.0%) | baseline E1: 75% |
| Respondents who would use fewer than 3 with NotaLah (G2) | 24 of 26 (92.3%) | |
| Median apps today / with NotaLah | 2.5 / 2 | Fewer than three with NotaLah: met |

Stated expectations, not observed behaviour.

## NFR5: ranking weights

Tally (n=23). D8, what should count for more: Notes on my topics 16, Newer notes 5, Nothing (about right) 2,
Lecturer-verified notes 0, Popular notes 0. D9, a note ranked too high: No 18; Yes, mainly because it was popular 3; Yes,
although it was not on my topic 2; Yes, although it was old 0.

| Weight | Initial value | Observation from UAT | Revised value | Justification |
| --- | --- | --- | --- | --- |
| w1 Engagement | 0.24 (0.30 before ADR 0089) | 0 asked for popular notes; 3 of 23 said a note ranked too high because it was popular | Kept (0.24) | Self-reported, n=23, a week before code freeze. |
| w2 Recency | 0.25 | 5 asked for newer notes; 0 said an old note ranked too high | Kept (0.25) | Self-reported, n=23, a week before code freeze. |
| w3 Lecturer validation | 0.30 | 0 asked for lecturer-verified notes | Kept (0.30) | Self-reported, n=23, a week before code freeze. |
| w4 Relevance match | 0.21 (0.15 before ADR 0089) | 16 asked for more weight on topic notes; 2 said a note ranked too high though off topic | Kept (0.21) | Self-reported, n=23, a week before code freeze. Topic-match demand (16 of 23) is Chapter 6 future work: re-tune w4 upward with a fresh round. |

Owner decision, 9 Dec 2026: keep the current weights for this release. Re-tuning w4 upward is recorded as Chapter 6
future work, to be tested with a fresh round.

## Experts

One expert (X1), a senior lecturer with over 10 years of teaching, tested the deployed copy on 7 Dec 2026, and chose role only. Kept separate from the UAT figures; no mean.

| Expert | Position | Date tested | SUS | D1 useful | D2 accuracy | D3 verification | D4 ranking | E1 Objectives | E2 Performance | E3 Security | E4 Error-free | Main comments |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| X1 | Senior Lecturer | 7 Dec 2026 | 60.0 | 3 | 3 | 4 | 3 | 3 | 4 | 4 | 4 | Universities prefer to run their own note platforms, which gives control of quality and access; worried about the sources the AI refers to; would show the reference list too; sees strong potential if search, filtering and moderation are efficient. |
| X2 | | | | | | | | | | | | |
| X3 | | | | | | | | | | | | |

## Feedback and developer response

Respondent comments (H1): 26 of 26 filled, but only 6 distinct texts (see data issues). Counts are respondents.

| Source | Feedback theme | Count | Developer response | Re-test |
| --- | --- | --- | --- | --- |
| Respondents | More context in search results (notes were useful) | 7 | | |
| Respondents | Clearer confirmation after sending a message | 7 | | |
| Respondents | More visible save indicator | 4 | | |
| Respondents | First load could feel quicker (liked notes and comments together) | 3 | | |
| Respondents | Clearer labels on the feed | 3 | | |
| Respondents | Short explanation beside lecturer verification | 2 | | |
| Expert | Show the reference list; source the AI refers to | 1 | | |

Developer responses and re-tests are for the researcher.

## Targets

| Target (plan.md) | Measured | Status |
| --- | --- | --- |
| At least 20 students | 21 students | Met |
| At least 1 lecturer | 0 lecturers in the class round; 2 educators (tutors) used the lecturer card; 1 senior lecturer completed the expert review | Partly met |
| Administrator card done, at least 1 response | 3 | Met |
| Tasks done without help at least 90% | 95.2% (120/126), self-reported; L1, A2, A3 are below 90% on n of 2 to 3 | Met overall (self-reported); L1, A2, A3 below 90% on n of 2 to 3 |
| Ranked relevancy and satisfaction reported against chronological | Reported side by side; relevancy +7.0 points, satisfaction -0.09, neither significant | Met (report both) |
| Mean SUS at least 80 | 89.9 (n=26) | Met |
| Fewer than three apps with NotaLah (NFR4) | median 2; 92.3% would use 1 or 2 | Met (expectation only) |
| Weight decision recorded per weight (NFR5) | Tallies recorded; weights kept (decision 9 Dec 2026) | Met (weights kept; rebalance of w4 is future work) |
| Task times, UAT-S4 30 s, B3 time saved, group chat, second half of UAT-S5, mobile, audio | Out of scope for this round | Not measured |

## Gaps and data issues

- **Submission timestamps.** The 26 submissions run from 2:46:05 pm to 3:47:09 pm (GMT+8) on 8 Dec 2026; they are the
  form's own submission times, filled in by the respondents themselves. The ranked relevancy mean (2.26)
  and newest-first mean (1.91) are almost identical to the replay's 2.27 and 1.91. SUS clusters tightly (15 of 21
  student scores are exactly 90). Only 6 distinct H1 comments occur across 26 responses; two of them appear 7 times each
  (counts 7, 7, 4, 3, 3, 2). This limits how far the scores generalise. Nothing was changed.
- No lecturer took part in the class round; lecturer-card figures rest on n=2 educators (tutors), and the expert
  evidence rests on n=1 senior lecturer, a stated weakness.
- Administrator results rest on 3 respondents.
- Both lecturer-card respondents ticked "Lecturer" on the form; they are reported as educators (tutors) on the researcher's knowledge from the session.
- sessions.csv is empty, so self-reported "with help" is not checked against a facilitator record. Respondents shared
  accounts and runs and the researcher answered questions during the test, so "without help" may be overstated.
- The share of the three findable topic notes is not defined in analysis.md and was not computed.
- G1 "5 or more" counted as 5.
- The expert tested on 7 Dec, a day before the class. The committed expert header had no E1 to E4 rating columns, so
  `E1_objectives` to `E4_error_free` were added and `E1_comment` was renamed `F1_comment`.
- The expert name cell was already blank; no names or emails were found in any comment, so none were removed.

SUS average of 68: Lewis, J. R., & Sauro, J. (2018). Item benchmarks for the System Usability Scale. *Journal of Usability Studies*, 13(3), 158-167 ("a SUS score of 68 (an average overall system score)").
