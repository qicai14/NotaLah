# Lecturer task script (P4)

Read the quoted instruction aloud, then start the clock. Scoring rules: [plan](../plan.md#timing-and-scoring). Record
results in the [results template](../results-template.md). The B3 time-saved protocol does not apply to the lecturer.

## Facilitator setup

After `vp run demo:reset`, sign the Admin login into the second browser profile and keep **Admin > Lecturers**
(`/admin/lecturers`) open. Credentials are in the [UAT README](../README.md#uat-seed-82).

## Test cases

| TC ID | Test description | Test data | Expected outcome | Actual outcome | Pass/Fail |
| --- | --- | --- | --- | --- | --- |
| UAT-L1 | Register as a lecturer and log in after approval | A made-up name, email, password (8 characters or more), programme and staff ID | The application is submitted; after the facilitator approves it, the participant logs in and the account shows as a lecturer | | |
| UAT-L2 | Review a student note and Super Like it with a remark | Note "Transactions and ACID" (Daniel Tan); any remark | The note shows as verified by the lecturer | | |
| UAT-L3 | Comment on a student note and confirm the comment is pinned | Note "Indexes and query speed" (Priya Nair); any comment | The comment appears pinned, above other comments | | |
| UAT-L4 | Filter search results to lecturer content for one module | Module `UAT101-3-2`; filter **Lecturer content only** | Results show only notes written or Super Liked by a lecturer: "Database normalisation in 3 steps", "SQL joins cheat sheet" and, if UAT-L2 succeeded, "Transactions and ACID" | | |
| UAT-L5 | Report a note for plagiarism | Note "Sprint planning checklist" (Daniel Tan); reason **Plagiarism** | The app confirms the report was sent to the moderators | | |

## Instructions

**UAT-L1.** "Register as a lecturer using made-up details." Pause the clock while the facilitator approves the
application in the second profile, then: "Your application has been approved. Log in." Record the sum of both parts.

After UAT-L1 the participant logs out and the facilitator signs them in with the Lecturer login (not timed). If UAT-L1
fails, do the same.

**UAT-L2.** "Find the student note 'Transactions and ACID', check it, and Super Like it with a short remark."

**Weight review (not timed, NFR5).** Open the feed and write down the titles of the first five notes. Ask: "Do these
suit what you teach?", "Is any popular note ranked above one you would recommend?" and "Is lecturer validation weighted
about right?" Open **Why this note?** on one card and ask whether the explanation makes sense. The seed has little
engagement and few verifications, so record when an answer cannot be judged from this data.

**UAT-L3.** "Leave a comment on the student note 'Indexes and query speed' and check that it is pinned."

**UAT-L4.** "Search for module UAT101-3-2 and show only lecturer content."

**UAT-L5.** "You think the note 'Sprint planning checklist' is copied. Report it for plagiarism."
