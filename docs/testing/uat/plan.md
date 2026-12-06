# UAT plan (#86)

One anonymous user acceptance round and a separate, optional expert review (ADR 0115). No result exists until it is
observed.

| Part | Who | How | Instrument |
| --- | --- | --- | --- |
| UAT | At least 20 students and 1 lecturer, anonymous | A hands-on test of about 10 minutes plus the form (pilot and time it) on the owner's laptop (`localhost`), owner present | Task card, then the [respondent form](forms/respondent-form.md) |
| Expert review (optional) | Up to 3 disclosed experts (a lecturer and lecturers, tutors or teachers), thanked with consent | The deployed copy with a lecturer account, in their own time (the same card on the laptop if no deployment) | [Expert card](cards/expert.md), then the [expert form](forms/expert-form.md) |

Task cards: [student](cards/student.md), [lecturer](cards/lecturer.md), [administrator](cards/admin.md),
[expert](cards/expert.md). Results: [results template](results-template.md). Chapter 5: [analysis steps](analysis.md).

## Objectives and measures

| Objective | Requirements | Source | Measure and target |
| --- | --- | --- | --- |
| Users complete their core tasks | FR1, FR2, FR4, FR6 to FR12, FR14 to FR16, FR18, FR19, FR33 | Form section C | Share of attempted tasks reported as done without help: at least 90% |
| The ranked feed is more relevant and satisfying than a chronological one (IR objective 3, mandatory in Chapter 5) | FR3, FR11 | Form section D | Relevancy score and satisfaction score for both lists, reported side by side |
| The system is usable | NFR2 (desktop only in this round) | Form section F (SUS) | Mean SUS at least 80 |
| Fewer separate applications per study session | NFR4 | Form section G | Fewer than three apps with NotaLah. Baseline: survey E1, 24 of 32 (75%) use three or more |
| Ranking weights re-evaluated, especially w1 and w4 | NFR5 | Form questions D8 and D9 | A recorded keep or revise decision per weight |

Not measured in this round: task times (including the UAT-S4 30 second target and the B3 time-saved ratio), group chat
(UAT-S6), accepting a message request (the second half of UAT-S5), mobile layouts and audio. Say so in the report.

## The chronological baseline

For a new account that follows the eight seeded authors, the **Following** tab lists the seeded published notes newest
first, and the **Feed** tab ranks the same notes with the heuristic. The seed already has likes, comments and four Super Likes
from 30 peer accounts, but none from the respondent, so each respondent first likes two notes on one topic; the ranked list then has an interest history to use. In each list respondents skip the
two liked notes and judge the first five others; more than three notes of the topic remain, so all five can match.
The seed publishes the modules in turn, so the newest notes are not all one topic. The tabs are labelled, so
the comparison is not blind. The order of viewing alternates; viewing **Following** first records views that can
change the ranked list, so the analysis also splits the results by order.

A reproducible replay of the ranking code over every possible liked pair (`vp run server#uat:replay -- dev`, no users
involved) gave, on the demo seed of about 71 notes, 2.27 matching notes among the first five unliked for the ranked
list against 1.91 for newest-first (ranked higher in 229 of 552 pairs, equal in 238, lower in 85). On a held-out
partition it gave 2.39 against 1.35, inflated by one module whose notes are never among that partition's newest; on
the demo seed newest-first has the better first-match rank in UAT103 (ADR 0117). Report whatever respondents give.

## Facilitator: once

- [ ] Record the commit or tag under test in the results file.
- [ ] Docker Desktop is running, `.env` exists and `vp install` has been run (root `README.md`, "Setup").
- [ ] Arrange at least one student to do the [administrator card](cards/admin.md) instead; that response is not one
      of the 20 students.
- [ ] Time each card with someone who has not seen the app.
- [ ] Create the two Google Forms from the form files. Turn off email collection and "Limit to 1 response".
- [ ] Try the student, lecturer and administrator cards yourself on a fresh reset, then submit and delete a test
      response. Fix any step that does not match the app.
- [ ] Optional, for the assisted note: set a live AI key. This counts matching lines without showing the key:

```powershell
(Select-String -Path .env -Pattern '^AI_API_KEY=.+').Count
```

## Facilitator: before each respondent (about a minute plus the reset)

1. Stop the running demo, then reset it, so earlier respondents' likes and notes do not change the ranking:

```powershell
vp run demo:reset
```

2. Start it and open `http://localhost:5173` in a new private window:

```powershell
vp run demo
```

3. Hand over the card. Give the respondent number; odd numbers view **Feed** first, even numbers **Following** first.
4. Be present but do not help unless asked. A task that needed help is reported as "with help".
5. When the card is done, open the form, then look away while it is filled in.

## Ethics and data

Consent is the first section of each form ([wording](consent.md)). Respondents are 18 or over and anonymous: no name,
email or student number is collected. Experts are named only with their consent. No audio, video or screen recording.
Accounts and content made during a session are erased by the next reset.

## Outside this pack

Issue #86 also asks for the relevance seed labels used by #77; this pack does not cover them.

## Limitations to state

Convenience sample; the owner is present during UAT; self-reported completion; one lecturer; seeded content of 79
published notes (the replay figures use about 71, which leaves out the 8 other-faculty notes); an unblinded feed comparison; one laptop, desktop browser; experts, if any, used a deployed copy.
