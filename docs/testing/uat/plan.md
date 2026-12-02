# UAT plan (#86)

Five participants, 5 to 9 December 2026, moderated sessions on the local demo (ADR 0108, ADR 0111). This plan applies
the task set, timing method and targets of [Chapter 4.5.2](../../chapter4/4.5_test_cases.md) (PR #134); where 4.5.2
still gives the earlier window and a minimum of three participants (ADR 0098), ADR 0111 applies.

Pack: [participant information and consent](consent-and-info.md); task scripts for the
[student](scripts/student.md), [lecturer](scripts/lecturer.md) and [administrator](scripts/admin.md); the
[results template](results-template.md); the [B3 protocol](b3-time-saved-protocol.md).

## Objectives

| No. | Objective | Requirements | Tasks | Measure and target |
| --- | --- | --- | --- | --- |
| O1 | Each role completes its core tasks without help | Student: FR6 to FR14, FR16. Lecturer: FR1, FR2, FR15, FR16, FR18, FR33. Administrator: FR1, FR19, FR33 | UAT-S1 to S6, L1 to L5, A1 to A3 | Tasks completed unaided / all task attempts at least 90% |
| O2 | The system is usable | NFR2 (desktop only in these sessions) | All, then SUS | Mean SUS at least 80 |
| O3 | Students find material quickly | FR4, FR5, FR12, NFR1 | UAT-S4 | Median under 30 seconds, module code and hashtag separately. Baseline: survey D1, 4 of 32 (12.5%) find a resource in under 2 minutes |
| O4 | The assistant saves time | FR8, FR28 | UAT-S2 | Median assisted/manual time ratio at most 0.5 (B3) |
| O5 | Fewer separate applications per study session | NFR4 | Interview after the tasks | Fewer than three apps per participant with NotaLah. Baseline: survey E1, 24 of 32 (75%) use three or more |
| O6 | Re-evaluate the ranking weights, especially w1 and w4 | NFR5, FR3, FR11, FR32 | Weight review after UAT-S3 (students) and UAT-L2 (lecturer) | A recorded decision per weight: keep or revise, with the reason |

Not covered by these tasks: mobile layouts, FR17 (audio), and the additions not named above. Do not read a UAT result
into them.

## Participants

Recorded by code, role, programme and year only. Consent is recorded for each (see
[consent-and-info.md](consent-and-info.md)).

| Code | Persona | Role in the app | Demo login (see [README](README.md#uat-seed-82)) | 4.5.2 tester ID |
| --- | --- | --- | --- | --- |
| P1 | Student | Student | UAT-S1 registers a new account; then Student 2 (Priya Nair) | UAT-1 |
| P2 | Student | Student | UAT-S1 registers a new account; then Student 3 (Wei Jie Lim) | UAT-4 |
| P3 | Student | Student | UAT-S1 registers a new account; then Student 1 (Daniel Tan) | UAT-5 |
| P4 | Lecturer | Lecturer | UAT-L1 registers a new lecturer account; then the Lecturer login (Dr Aisha Rahman) | UAT-2 |
| P5 | Student acting as administrator | Administrator | The Admin login | UAT-3 |

P5 is a student playing the administrator persona; state this when reporting the result.

## Schedule (proposed; the facilitator confirms times)

| Date (2026) | Slot | Participant | Planned length | Confirmed time |
| --- | --- | --- | --- | --- |
| Sat 5 Dec | before the first session | Facilitator dry run of all three scripts, expert reference times | 90 min | |
| Sat 5 Dec | after the dry run | P1 (student) | 60 min | |
| Sun 6 Dec | | P2 (student) | 60 min | |
| Mon 7 Dec | | P4 (lecturer) | 45 min | |
| Tue 8 Dec | slot 1 | P3 (student) | 60 min | |
| Tue 8 Dec | slot 2 | P5 (administrator) | 30 min | |
| Wed 9 Dec | | Re-tests of fixed tasks; spare slot for a missed session | as needed | |

The planned lengths are scheduling estimates, not measurements. B3 order follows the student codes (P1 manual first,
P2 assisted first, P3 manual first), so keep the codes even if the dates move.

## Roles

- **Facilitator (developer):** runs the setup, reads each task aloud, times it, records results. Gives no help unless
  the participant asks or is stuck; any help is recorded and the task then counts as not completed unaided.
- **Observer (optional):** records errors, hesitations and quotes. Does not speak to the participant during a task.
  Without an observer the facilitator records these too.
- **Participant:** works alone on the facilitator's laptop and may think aloud, stop a task or leave at any time.

## Equipment

One laptop, desktop browser window, mouse. Most seeded notes are 16:9 landscape, so keep the window maximised. A
stopwatch. A second browser profile (or a different browser) for the facilitator, so that the two sign-ins do not share
cookies.

## Once, before the first session

- [ ] Record the commit or tag under test (planned tag `v1.0-uat`) in the results file. Keep it for all sessions unless
      a fix is made; record every fix and the new commit.
- [ ] Docker Desktop is running; `.env` exists and `vp install` has been run (root `README.md`, "Setup").
- [ ] For UAT-S2: a live AI provider key is set. This counts matching lines without showing the key; expect 1:

```powershell
(Select-String -Path .env -Pattern '^AI_API_KEY=.+').Count
```

- [ ] Dry run of every script on a fresh reset; note any step that does not match the app and fix the script.
- [ ] Take the expert reference time for each task (below).
- [ ] Prepare consent forms and one copy of the results template per participant, stored outside the repository until
      anonymised.

## Before each participant

1. Stop any running `vp run dev`.
2. Reset and seed the demo database:

```powershell
vp run demo:reset
```

3. Start the app and open `http://localhost:5173`:

```powershell
vp run demo
```

4. Check the feed shows notes and log in once with the participant's demo login.
5. Do the role's "Facilitator setup" at the top of its script, in the second browser profile.
6. Open a new private window for the participant, with no signed-in session.
7. Collect consent before the first task.

## Session order

1. Information sheet, questions, signed consent.
2. Demographics (programme, year) and the apps used in a typical study session (NFR4, first column).
3. Tasks from the role script.
4. NFR5 weight review (students and lecturer).
5. NFR4 second part, four-category ratings, SUS, open feedback.

## Timing and scoring

- The clock starts at the end of the task instruction and stops when the participant reaches the stated end state.
- **Unaided (Y):** end state reached with no help. **Helped (H):** reached after help. **Failed (N):** abandoned, or not
  reached within 10 minutes (a limit chosen for session length). Only Y counts toward the success rate.
- **Errors:** count each wrong action the participant had to undo or retry, and each system error message or crash.
  Note which kind.
- Task attempts: each student has 7 (UAT-S2 counts its manual and assisted runs separately), the lecturer 5 and the
  administrator 3, 29 in all. The 90% target therefore needs at least 27 unaided.
- **Negative feedback or a failed task:** fix, then the same participant re-tests the affected task by 9 December.
  Record both iterations. The code is frozen apart from fixes and UAT-blocking bugs.

## Expert reference times

For comparison only, not a pass criterion (4.5.2). The automated values are scripted steps from
[`../e2e-baseline.json`](../e2e-baseline.json) (measured 6 November 2026 UTC), a floor rather than a human time. Where
there is none, the facilitator times the task by hand in the dry run. L2, S2 and A2 scripts differ from the UAT wording
in places, so time those by hand too if the comparison is reported.

| Task | Automated time (s) | Hand time (s) |
| --- | --- | --- |
| UAT-S1 | none | |
| UAT-S2 | 3.6 manual, 1.2 assisted (stub provider) | |
| UAT-S3 | 1.0 | |
| UAT-S4 | 1.3 module code, 1.0 hashtag | |
| UAT-S5 | 3.4 | |
| UAT-S6 | none | |
| UAT-L1 | none | |
| UAT-L2 | 0.8 | |
| UAT-L3 | none | |
| UAT-L4 | none | |
| UAT-L5 | none | |
| UAT-A1 | none | |
| UAT-A2 | 2.3 (resolves two notes and suspends) | |
| UAT-A3 | none | |

## After the sessions

Complete the [results template](results-template.md), then copy the results into the tables of
[Chapter 4.5.2](../../chapter4/4.5_test_cases.md) (its Time and Completed columns feed the
[traceability matrix](../traceability.md)) and write Chapter 5.4 from them. Do not fill in anything that was not
observed.
