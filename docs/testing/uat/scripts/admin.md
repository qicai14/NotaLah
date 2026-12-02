# Administrator task script (P5)

Read the quoted instruction aloud, then start the clock. Scoring rules: [plan](../plan.md#timing-and-scoring). Record
results in the [results template](../results-template.md). The B3 time-saved protocol does not apply to the
administrator. P5 is a student acting as administrator.

## Facilitator setup (after `vp run demo:reset`, in the second browser profile)

The seed has no pending lecturer application and has reports on only two notes, so add:

1. Register two lecturer accounts with made-up details, display names "UAT Applicant One" and "UAT Applicant Two".
2. Sign in with the Student 2 login (Priya Nair), open "Writing good user stories" (Wei Jie Lim), choose **More actions >
   Report**, reason **Spam**, and send.
3. Log out of the second profile. Sign the participant's window in with the Admin login. Credentials are in the
   [UAT README](../README.md#uat-seed-82).

**Admin > Reports** should now list three notes: "Copied exam answers (hidden)" (two reports), "Subnetting made simple"
and "Writing good user stories".

## Test cases

| TC ID | Test description | Test data | Expected outcome | Actual outcome | Pass/Fail |
| --- | --- | --- | --- | --- | --- |
| UAT-A1 | Approve one lecturer application and reject another | Approve "UAT Applicant One"; reject "UAT Applicant Two" with any reason | Both applications leave the pending list, one approved and one rejected | | |
| UAT-A2 | Resolve three reported notes: dismiss one, hide one, hide one and suspend its author | Dismiss "Subnetting made simple"; hide "Writing good user stories"; hide "Copied exam answers (hidden)" and suspend Daniel Tan; any remarks and reason | The queue shows no open reports; Daniel Tan's status is suspended | | |
| UAT-A3 | Find a user by name, restrict the account, then reinstate it | User "Priya Nair"; any reasons | The account shows as restricted and then active again | | |

## Instructions

**UAT-A1.** "Two people have applied to be lecturers. Approve UAT Applicant One and reject UAT Applicant Two."

**UAT-A2.** "Deal with the reported notes. The report on 'Subnetting made simple' is unfounded: dismiss it. Hide
'Writing good user stories'. For 'Copied exam answers', uphold the reports by hiding the note, and suspend its author."
The note is already hidden by the seed; **Hide note** upholds its open reports.

**UAT-A3.** "Find the user Priya Nair, restrict the account, then reinstate it."
