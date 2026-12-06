# docs/testing/uat

User acceptance testing for Chapter 5.4 (#86, ADR 0115): an anonymous round with at least 20 students and 1 lecturer,
and an optional review by up to 3 disclosed experts. No results are recorded until it runs.

## Start here

To run the UAT round (as facilitator or as an assistant agent), read [facilitator-guide.md](facilitator-guide.md) first,
then [plan.md](plan.md). An agent must follow the guide's hard rules: never read `.env`, use `vp` only, run `vp run demo`
not `vp run dev`, make no commits, and never act as a respondent.

| File | Contents |
|---|---|
| [plan.md](plan.md) | Method, measures, chronological baseline, facilitator checklist, limitations |
| [consent.md](consent.md) | Consent wording for respondents and experts |
| [cards/student.md](cards/student.md), [lecturer](cards/lecturer.md), [admin](cards/admin.md), [expert](cards/expert.md) | One task card per role |
| [forms/respondent-form.md](forms/respondent-form.md), [expert](forms/expert-form.md) | Google Form questions |
| [results-template.md](results-template.md), `results/*.csv` | Result tables and CSV columns; `results/sessions.csv` is the facilitator's session log |
| [facilitator-guide.md](facilitator-guide.md) | Step-by-step guide and hard rules for the facilitator or an assistant agent in the #86 round |
| [analysis.md](analysis.md) | Scoring and Chapter 5 analysis |
| [b3-time-saved-protocol.md](b3-time-saved-protocol.md) | B3 timing (#122), not run under ADR 0115 |

The rest of this page covers the data the participants use.

## Demo and UAT sessions (#175)

`vp run demo:reset` wipes and reseeds a separate database, `notalah_demo`, on the same local Postgres (creating it on
first use), and `vp run demo` runs the app on it. Run the reset before each participant. Both work in PowerShell and
need no environment variables beyond `.env`. Run `vp run demo`, not `vp run dev`, in front of participants: `dev` serves
the development database, which can still hold rows from older seeds (such as portrait notes titled "UAT: ..."). The reset opts in to `notalah_demo` by exact name through the guard below,
and refuses production or a `DATABASE_URL` on another machine. Accounts and notes are those of the seed below.

## UAT seed (#82)

Adds 39 UAT accounts (an admin, the lecturer, three students, four students from other faculties and 30 peer accounts that author nothing), 3 modules, 79 published notes and 1 hidden note (with valid slide decks; about nine in ten are 16:9), plus the peers' likes, comments and four Super Likes, to the database `DATABASE_URL` points at.
It never truncates or deletes: existing users, modules and notes are kept, and running it twice adds nothing new. It
does not reset the password of an account that already exists.

```
vp run server#uat:seed
```

It prints the database name and how many rows were inserted and how many were skipped because they already existed.
`UAT_PASSWORD` sets the password of newly created accounts (at least 8 characters, at most 72 bytes; the seed stops
with an error otherwise). It sets one password for every role, and the demo uses `UAT_PASSWORD` from `.env` for every role. Without it the seed falls back to the per-role default
(`${role}123`) outside production. Use it only for UAT, never as a real credential. With `NODE_ENV=production` the seed refuses to run without `UAT_PASSWORD`, because the default passwords are public.

To wipe and reseed a local dev database (the one `vp run db:up` creates, `notalah`), opt in by naming it exactly:

```
UAT_RESET_DATABASE=notalah vp run server#uat:reset
```

It empties every table except `schema_migrations` and `MODULE_T`, so all dev data is lost. Without the variable the
reset only runs on `notalah_test` and `notalah_test_*`; it never runs with `NODE_ENV=production`.

Never use `load:seed` for UAT: it wipes the database and refuses anything not named `notalah_test_*`.

| Role | Email | Password | Notes |
|---|---|---|---|
| Admin (NotaLah Admin) | admin@gmail.com | `UAT_PASSWORD` | Moderation and lecturer approval; owns no notes |
| Lecturer (Dr Aisha Rahman, approved) | aisha@gmail.com | `UAT_PASSWORD` | Can verify notes |
| Student 1 (Daniel Tan) | daniel@gmail.com | `UAT_PASSWORD` | Author of the hidden note, the target of the admin's suspend step |
| Student 2 (Priya Nair) | priya@gmail.com | `UAT_PASSWORD` | |
| Student 3 (Wei Jie Lim) | weijie@gmail.com | `UAT_PASSWORD` | |

To log in, reset and start the demo (`vp run demo:reset`, then `vp run demo`), open the login page and sign in with one of the emails above and its password. Seeded modules are `UAT101-3-2` (Database Systems), `UAT102-3-2` (Operating Systems and Networks) and
`UAT103-3-2` (Agile Software Development); the 14 published showcase notes carry the hashtag `uat`; all 79 published public notes show on the feed. Eight of them come from other faculties
(`server/src/scripts/uat/faculty.ts`, modules from the migrated catalogue, ADR 0120); their authors are
nurul@gmail.com, arjun@gmail.com, chloe@gmail.com and farid@gmail.com (password: `UAT_PASSWORD` from `.env`, or the per-role default `${role}123` without it, outside production). The replay of ADR 0117
leaves those eight out.

The notes belong to the lecturer and the students, so they appear on those profiles and in search (try `uat`).

Moderation data: one note ("Copied exam answers (hidden)") is hidden and is the most recently hidden note; its
author is Daniel Tan. Three open reports are seeded (two on the hidden note, one on "Subnetting made simple"),
all by other seeded students, so the admin queue is not empty. A rerun adds no second report.

## B3 time saved with the assistant

Protocol, task script and the empty timing table: [b3-time-saved-protocol.md](b3-time-saved-protocol.md) (#122).
