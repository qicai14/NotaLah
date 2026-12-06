# Analysis steps for Chapter 5 (#86)

Do these once, after collection closes. Report n with every figure; report what was measured, including unmet targets.

## 1. Export and clean

1. In each Google Form: **Responses > Link to Sheets**, then download the CSV.
2. Replace the header row with the one in [results/respondents.csv](results/respondents.csv) or
   [results/experts.csv](results/experts.csv). The export has one column per question and grid row in form order; check
   a few cells against the form before saving. The three task grids fill `C_*` columns by role.
3. Delete rows without consent and your own test rows. Note how many were removed and why.
4. For experts who chose "role only", clear `B1_name` before committing. Check comments for names and remove them.
5. The owner reviews and commits the cleaned files.

## 2. SUS

In the Sheet, with the respondent columns as in the CSV (`SUS1` to `SUS10` in `AM` to `AV`), per row:

```text
=((AM2+AO2+AQ2+AS2+AU2-5)+(25-(AN2+AP2+AR2+AT2+AV2)))*2.5
```

The grid answers must be numbers 1 to 5. For the expert sheet (`SUS1` to `SUS10` in `H` to `Q`):

```text
=((H2+J2+L2+N2+P2-5)+(25-(I2+K2+M2+O2+Q2)))*2.5
```

Report mean, standard deviation, minimum, maximum and n (`AVERAGE`, `STDEV`, `MIN`, `MAX`, `COUNT`). A SUS score runs
from 0 to 100 and is not a percentage. Compare the mean with the target of 80 and with the commonly cited average of 68
(Sauro, 2011; check the citation before using it).

## 3. Relevancy and satisfaction (mandatory)

Use student and lecturer rows with both counts.

- **Relevancy score** per list: `AVERAGE(count) / 5 * 100`. More than three notes of the topic remain after the two
  liked ones, so the highest possible score is 100%. A count above 5 is impossible: list such rows as data errors and
  report with and without them.
- **Expected result, for comparison only:** the replay of the ranking code over every liked pair gives a mean of 2.27
  matching notes for the ranked list against 1.91 for newest-first on the demo seed, and 2.39 against 1.35 on a
  held-out partition, the latter inflated by one module whose notes are never among that partition's newest (ADR
  0117). It is a replay of simulated respondents, not a prediction of the UAT.
- **Relevance rating** and **satisfaction score** per list: mean and standard deviation of D5a, D5b, D6a, D6b.
- **Paired comparison:** for each measure count respondents with ranked higher (w), equal, and lower (l). Two-sided sign
  test: `=MIN(1, 2*BINOMDIST(MIN(w,l), w+l, 0.5, TRUE))`. State the p value and that the sample is small.
- Repeat the means split by D1 (which list was seen first) to show any order effect.
- Preference: counts of D7.

## 4. Task completion

Per task: without help, with help, not done, not tried. Rate = without help / (all tried). Overall rate = all
without-help answers / all tried answers; compare with 90%. These are self-reported. Match each response to its row in [results/sessions.csv](results/sessions.csv) by order and
by the form timestamp against `end_time` (the form has no respondent number). Where the facilitator's observed "with
help" and the self-report disagree, report both counts and overwrite neither.

## 5. Acceptance items, NFR4, NFR5

- E1 to E6: mean and percentage rating 4 or 5. A clustered bar chart per item, as in the senior sample.
- NFR4: share with G1 of 3 or more; share with G2 of 1 or 2; medians. These are stated expectations, not observed
  behaviour.
- NFR5: tally D8 and D9, set them against the relevancy results, and record keep or revise per weight. A revision needs
  a code change, the ranking tests and an ADR.
- Demographics: counts for B1 to B4.

## 6. Experts

Report each expert's SUS and ratings individually (no mean without saying n), quote comments with the consented
attribution, and keep them separate from the UAT figures.

## 7. Write up

1. Fill in the [results template](results-template.md).
2. Copy the outcome into [Chapter 4.5.2](../../chapter4/4.5_test_cases.md) and rebuild the chapter; its Completed column
   feeds the [traceability matrix](../traceability.md). Chapter 4.5.2 still describes the earlier moderated plan and
   must be rewritten to ADR 0115 first (under #86).
3. Chapter 5.4: background, task completion, feed comparison, SUS, NFR4, NFR5, expert review, feedback and response,
   limitations (see the [plan](plan.md#limitations-to-state)). Add each form chart with 2 to 3 lines of reading.
4. Thank the named experts in the acknowledgements only if they consented.
