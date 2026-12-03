# 0115 - UAT as an anonymous round with an optional expert review (#86, 3 Dec 2026)

- **Context:** ADR 0111 planned moderated, timed sessions with five named-by-code participants. The supervisor requires
  a relevancy score and a satisfaction score for the heuristic feed against a chronological baseline in Chapter 5, which
  five people cannot support well.
- **Decision (user, 3 Dec):** one anonymous UAT round with at least 20 students and 1 lecturer, each a 5 to 10 minute (to be piloted: the pack plans about 10 minutes plus the form)
  hands-on test on the owner's laptop with the owner present, followed by one short Google Form: consent, demographics
  and role, self-reported task completion, ranked against chronological relevancy and satisfaction, SUS, NFR4 and one
  comment. The owner's words on the experts: 3 disclosed experts, thanked with consent, testing "in detail" in their own
  time on the deployed link, with a separate Google Form "as long as necessary, friction as low as possible"; everyone
  else uses localhost. The expert form has SUS, teaching-use questions, the four APU rating categories (Objectives met,
  Performance, Security, Error-free; PR #203) and comments. Moderated timed sessions are dropped. The five recruited
  participants join the anonymous pool.
- **Orchestrator proposals, not owner decisions:** dropping "a separate expert review method" and the "Departures from
  the course UAT format" framing below.
- **Choices made in the pack:** the chronological baseline is the Following tab of a new account that follows the four
  seeded authors, so the app is unchanged; the UAT seed now publishes the three modules in turn (before, the five
  newest notes were all one module, which fixed the baseline count); the demo database is reset between respondents; an administrator card is done by
  a student acting as administrator.
- **Replay before collection (3 Dec, ranking code only, no users):** over the 20 possible liked pairs of the two
  offered topics, matching notes among the first five unliked were: ranked mean 1.30, newest first 1.50; ranked higher
  in 3 pairs, equal in 10, lower in 7. Neither the weights nor the seed order was tuned to change this. With 14 notes,
  recency and lecturer authorship outweigh the interest from two likes.
- **Departures from the course UAT format (fyp-standards):** respondents are anonymous (no names, positions or start
  and end times; the form timestamp is kept), a fix cannot be re-tested with the same anonymous person, and the
  administrator persona is a student. Experts give names, positions and times with consent. To be confirmed with the
  supervisor.
- **Consequences:** no task times, so the UAT-S4 30 second target and the B3 ratio (#122) are not measured; UAT-S6
  (group chat) and accepting a request (UAT-S5) are not on the cards; task completion is self-reported; the comparison
  is not blind. Chapter 4.5.2 must be rewritten to match (under #86).
- **Alternatives:** keep ADR 0111 (timed observations, too few answers for the feed comparison); add a chronological
  switch to the Feed (new code during the freeze).
- **Reversibility:** High before collection starts; the pack is documentation only.
- **Tests:** none; UAT task IDs UAT-S1 to A3 are kept for traceability.

Supersedes 0111.
