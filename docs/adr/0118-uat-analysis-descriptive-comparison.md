# 0118 - UAT ranked-feed comparison reported as measured, without a significance test (#86, 4 Dec 2026)

- **Context:** the Chapter 5 drafts planned a two-sided sign test on the paired ratings of the ranked feed and the
  newest-first list (UAT form items D5a/D5b, D6a/D6b). The sign test was the report writer's proposal and was not in
  the repository's UAT documents. With about 20 respondents it has little power, and a non-significant p value invites
  a stronger reading than the data supports.
- **Decision:** owner's words (kickoff of 4 Dec): "Drop the two-sided sign test: just report the ranked-feed
  comparison as measured." Chapters 1, 3 and 5 report means, standard deviations and the counts of respondents who
  rated the ranked list higher, equal or lower; the success criterion is the ranked mean above the chronological mean.
  No p value is reported.
- **Consequences:** the result is descriptive for this group and supports no inference beyond it (Chapter 3 already
  says so). Report commit: FYP_Submissions `report-lane-1203` 1cfbc31.
