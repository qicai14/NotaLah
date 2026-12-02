# 0115 - UAT as an anonymous round with an optional expert review (#86, 3 Dec 2026)

- **Context:** ADR 0111 planned moderated, timed sessions with five named-by-code participants. The supervisor requires
  a relevancy score and a satisfaction score for the heuristic feed against a chronological baseline in Chapter 5, which
  five people cannot support well.
- **Decision (user, 3 Dec):** one anonymous UAT round with at least 20 students and 1 lecturer, each a 5 to 10 minute
  hands-on test on the owner's laptop with the owner present, followed by one short Google Form: consent, demographics
  and role, self-reported task completion, ranked against chronological relevancy and satisfaction, SUS, NFR4 and one
  comment. Up to 3 disclosed experts, thanked with consent, review the app with lecturer accounts in their own time and
  fill in a separate form (SUS, teaching-use questions, comments). Moderated timed sessions and a separate expert review
  method are dropped. The five recruited participants join the anonymous pool.
- **Choices made in the pack:** the chronological baseline is the Following tab of a new account that follows the four
  seeded authors, so no code changes; the demo database is reset between respondents; an administrator card is done by
  a student acting as administrator.
- **Consequences:** no task times, so the UAT-S4 30 second target and the B3 ratio (#122) are not measured; UAT-S6
  (group chat) and accepting a request (UAT-S5) are not on the cards; task completion is self-reported; the comparison
  is not blind. Chapter 4.5.2 must be rewritten to match.
- **Alternatives:** keep ADR 0111 (timed observations, too few answers for the feed comparison); add a chronological
  switch to the Feed (new code during the freeze).
- **Reversibility:** High before collection starts; the pack is documentation only.
- **Tests:** none; UAT task IDs UAT-S1 to A3 are kept for traceability.

Supersedes 0111.
