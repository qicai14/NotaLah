# Facilitator guide for the #86 UAT round

This guide is for the facilitator and for an assistant agent (an AI coding agent opened at the root of the NotaLah
repo). An agent knows nothing about this project yet: read this file fully before you act.

## Purpose and the assistant agent's role

NotaLah is a note-sharing web app (an APU final-year project). Issue #86 is a user acceptance test (UAT): about 20
students, 1 lecturer and at least 1 student on the administrator card each do a short task card on the owner's Windows
laptop, then fill in a Google Form. The owner is the facilitator. An assistant agent helps the facilitator.

The assistant agent (or the facilitator) does these things:
- Prepare and reset the local demo between respondents.
- Do the facilitator-side browser steps the cards require: approve the lecturer respondent's application as admin in a
  second browser profile, and the pre-steps of the [admin card](cards/admin.md).
- Keep the session log, [results/sessions.csv](results/sessions.csv).
- After the round, compile the Google Forms CSV export into [results/respondents.csv](results/respondents.csv) and
  [results-template.md](results-template.md), following [analysis.md](analysis.md).

The assistant agent never does these things:
- Act as a respondent, fill in or change a respondent's answers, or help a respondent during a task.
- Record anything that identifies a respondent: no name, email or student number ([consent.md](consent.md)).

Read first: [plan.md](plan.md), [README.md](README.md) (logins and seed), the cards in [cards/](cards/) and
[forms/respondent-form.md](forms/respondent-form.md).

## Hard rules

- Never read, print or edit `.env`. To check that a key exists, run
  `(Select-String -Path .env -Pattern '^KEY=.+').Count` (replace `KEY`). A result of 1 means it is set.
- Use `vp` only. Never use `npm` or `npx`.
- In front of respondents run `vp run demo`, never `vp run dev`.
- Make no AI calls unless the owner says the AI key is set.
- Make no git commits or pushes and no branch changes unless the owner asks.
- Do not change app code during the round. If the app and a card disagree, report the mismatch to the owner.
- Stop every process you start.
- Never write the demo password anywhere. Refer to it as `UAT_PASSWORD` from `.env`.

## One-time setup (PowerShell)

1. Start Docker Desktop and wait until it is running. Its engine can hang: if commands fail, restart Docker Desktop.
2. Make sure ports 5173 and 4000 are free. Stop anything else that uses them.
3. Run `vp install`.
4. Check that `.env` exists (the owner creates it from `.env.example`; see [root README](../../../README.md), "Setup") and that `UAT_PASSWORD` is set. The owner sets it. Check with
   `(Select-String -Path .env -Pattern '^UAT_PASSWORD=.+').Count`.
5. Run `vp run demo:reset`, then `vp run demo`.
6. Open http://localhost:5173.
7. Check http://localhost:4000/api/health/db. It should return `{"status":"ok","db":"up"}`.
8. Write the tag under test in [results-template.md](results-template.md) ("Commit or tag tested"). Record `v1.1-uat` only if
   `git rev-parse HEAD` equals `git rev-parse v1.1-uat^{commit}`. Otherwise record the output of
   `git rev-parse --short HEAD`.

## Facilitator checklist, once

The owner has made both Google Forms (email collection and "Limit to 1 response" are off):
- UAT form: https://forms.gle/pXHFc6tjQ9S17e3e6
- Expert form: https://forms.gle/FzLHYQod3Yy6xVj8A

Then:
- [ ] Do a dry run of each card (student, lecturer, administrator) on a fresh reset, and time it. Walk it as the
      facilitator, not as a respondent. Note any step that does not match the app.
- [ ] Delete the test response from the form afterwards.
- [ ] Arrange at least one student for the [admin card](cards/admin.md).

## Who logs in with what

- Student and lecturer respondents register new accounts with made-up details. They do not use the demo accounts.
- The demo accounts are for the facilitator (emails and roles in [README.md](README.md#uat-seed-82), password
  `UAT_PASSWORD` from `.env`):
  - admin: approves the lecturer, and signs the admin-card respondent in.
  - priya: makes the report in the admin card's pre-steps.
  - aisha, daniel and weijie are seeded accounts; respondents do not need them.
- Experts use the Render deployment with their own account and [cards/expert.md](cards/expert.md). They do not use
  this laptop.

## Per respondent

1. Stop the running demo (stop the `vp run demo` process).
2. Run `vp run demo:reset`, then `vp run demo`.
3. Open http://localhost:5173 in a new private window.
4. Give the respondent the next number (1, 2, 3, ...) and their card. Odd numbers see **Feed** first, even numbers
   **Following** first. On the lecturer card, the facilitator circles the first list.
5. Card-specific preparation:
   - Lecturer card: in a second browser profile, sign in as admin and open `/admin/lecturers`. When the respondent says
     they have registered, approve the application.
   - Admin card: do the pre-steps in [cards/admin.md](cards/admin.md) (register two lecturer applicants, "UAT Applicant
     One" and "UAT Applicant Two"; sign in as Priya and report "Writing good user stories" as Spam; sign out; sign the
     respondent's window in as admin).
6. Stay present. Do not help unless the respondent asks. Note which tasks needed help.
7. When the card is done, open the form for the respondent and look away while it is filled in.
8. Add one row to [results/sessions.csv](results/sessions.csv). Columns: `respondent_no`, `card`, `first_list` (empty for the admin card),
   `date`, `start_time`, `end_time`, `helped_tasks` (the task IDs, such as UAT-S3), `facilitator_notes`. Use no names or
   emails. This is the observed "with help" record. The form has no respondent number, so you match rows by order and by the form timestamp against `end_time`.
   The form's self-report is checked against it.

## Targets and finish

- At least 20 students and 1 lecturer, plus at least 1 student on the admin card (not counted in the 20).
- After the last session, the owner exports both Google Forms responses (UAT and expert) as CSV and saves the raw
  files outside the repo in `C:\Users\reymy\Code Projects\FYP\run-logs\uat-raw\`.
- Clean them into `results/respondents.csv` and `results/experts.csv` and fill `results-template.md` following
  [analysis.md](analysis.md). Leave anything not observed empty. Do not commit: the owner reviews and commits.
- Where the form's "with help" answers and `sessions.csv` disagree, report the facilitator's observation alongside
  the self-report (both counts). Do not overwrite either.
- Tell the owner what you filled in and what is empty. The owner then hands back to Claude for Ch 5.4 and Ch 6.

## Troubleshooting

- Login fails: `UAT_PASSWORD` in `.env` is not set, or a shell-level `UAT_PASSWORD` overrides it. Check with
  `Test-Path Env:UAT_PASSWORD`. If it is True, tell the owner.
- The demo shows old data: you ran `vp run dev` instead of `vp run demo`, or you skipped the reset.
- A port is busy: stop the process that holds 5173 or 4000, then start the demo again.
- Docker commands hang: restart Docker Desktop.
