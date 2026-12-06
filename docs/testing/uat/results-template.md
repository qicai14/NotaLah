# UAT results (#86)

Template: every result cell stays empty until observed. Raw rows go in
[results/respondents.csv](results/respondents.csv) and [results/experts.csv](results/experts.csv); the method is in the
[analysis steps](analysis.md). The facilitator's observed "with help" record is
[results/sessions.csv](results/sessions.csv); the form's self-report is checked against it. Commit or tag tested: ______. Sessions from ______ to ______.

## Respondents

| Role | Count | First and last submission | Programmes and years | Age groups | Gender |
| --- | --- | --- | --- | --- | --- |
| Student | | | | | |
| Lecturer | | | | | |
| Student acting as administrator | | | | | |

## Task completion

| TC ID | Test description | Test data | Expected outcome | Actual outcome (without help / with help / not done / not tried) | Pass/Fail |
| --- | --- | --- | --- | --- | --- |
| UAT-S1 | Register, log in, complete the profile | Made-up details | Profile shows programme and bio | | |
| UAT-S2 | Create, save as draft and publish a note of two or three slides | Own text, a module, two hashtags | Public note page opens | | |
| UAT-S3 | Browse both feeds and comment | Seeded notes | Comment appears | | |
| UAT-S4 | Find notes by module code and hashtag | `UAT102-3-2` or `UAT103-3-2`; `#os` or `#agile` | Matching seeded notes listed | | |
| UAT-S5 | Message the author of a note | "Database normalisation in 3 steps" | Request sent | | |
| UAT-L1 | Register as a lecturer, log in after approval | Made-up details | Logged in as lecturer | | |
| UAT-L2 | Super Like a student note | "Transactions and ACID" | Note shows as verified | | |
| UAT-L3 | Comment on a student note | "Indexes and query speed" | Comment pinned | | |
| UAT-L4 | Filter to lecturer content | `UAT101-3-2` | Only lecturer content listed | | |
| UAT-L5 | Report a note | "Sprint planning checklist", Plagiarism | Report confirmed | | |
| UAT-A1 | Approve and reject applications | Two made-up applicants | Neither pending | | |
| UAT-A2 | Resolve three reported notes | Dismiss, hide, hide and suspend | No open reports | | |
| UAT-A3 | Restrict and reinstate a user | Priya Nair | Active again | | |

A task passes when at least 90% of those who tried it did it without help. The lecturer's feed task (S3L) is reported
with UAT-S3.

## Ranked feed against newest first (mandatory Chapter 5 metric)

| Measure | Ranked (Feed) | Chronological (Following) | Difference | Respondents higher / equal / lower for ranked |
| --- | --- | --- | --- | --- |
| Relevancy score (% of first five unliked on topic) | | | | |
| Share of the three findable topic notes shown (%) | | | | |
| Relevance rating, mean (1 to 5) | | | | |
| Satisfaction score, mean (1 to 5) | | | | |
| Preferred list (count) | | | no preference: | |

## Acceptance ratings (1 to 5)

| Item | n | Mean | % rating 4 or 5 |
| --- | --- | --- | --- |
| Objectives Met (E1) | | | |
| Performance (E2) | | | |
| Security (E3) | | | |
| Error-Free (E4) | | | |
| Slide feed useful (E5) | | | |
| Verification and explanation help trust (E6) | | | |

## System Usability Scale

| Group | n | Mean | Standard deviation | Minimum | Maximum | Target |
| --- | --- | --- | --- | --- | --- | --- |
| UAT respondents | | | | | | Mean at least 80 |
| Experts | | | | | | reported separately |

## NFR4: study apps

| Measure | Result | Target |
| --- | --- | --- |
| Respondents using 3 or more apps today (G1) | | baseline E1: 75% |
| Respondents who would use fewer than 3 with NotaLah (G2) | | |
| Median apps today / with NotaLah | | Fewer than three with NotaLah |

## NFR5: ranking weights

Tally of D8 and D9: ______

| Weight | Initial value | Observation from UAT | Revised value | Justification |
| --- | --- | --- | --- | --- |
| w1 Engagement | 0.24 (0.30 before ADR 0089) | | | |
| w2 Recency | 0.25 | | | |
| w3 Lecturer validation | 0.30 | | | |
| w4 Relevance match | 0.21 (0.15 before ADR 0089) | | | |

Weights must still sum to 1 and the score stays deterministic. If nothing changes, repeat the value and say why.

## Experts

| Expert (name or role, as consented) | Position | Date and time tested | SUS | D1 useful | D2 accuracy | D3 verification | D4 ranking | E1 Objectives | E2 Performance | E3 Security | E4 Error-free | Main comments |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| X1 | | | | | | | | | | | | |
| X2 | | | | | | | | | | | | |
| X3 | | | | | | | | | | | | |

## Feedback and developer response

| Source | Feedback theme | Count | Developer response (fix, issue number, or reason not to) | Re-test (who, date, result) |
| --- | --- | --- | --- | --- |
| | | | | |

Anonymous respondents cannot be contacted again; re-test a fix with any who can still be reached or with an expert, and
say which.

## Summary

| Measure | Target | Result | Met (Y/N) |
| --- | --- | --- | --- |
| Valid anonymous responses | At least 20 students and 1 lecturer | | |
| Administrator card done | At least 1 response | | |
| Tasks done without help / tasks tried | At least 90% | | |
| Ranked relevancy and satisfaction above chronological | Report both | | |
| Mean SUS | At least 80 | | |
| Apps with NotaLah (NFR4) | Fewer than three | | |
| Weight decision recorded (NFR5) | Per weight | | |

Synthesis of feedback: ______
