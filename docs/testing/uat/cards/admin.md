# Administrator task card (about 5 minutes)

Done by at least one student respondent, acting as administrator, instead of the student card. The facilitator signs
you in. Ask if you are stuck, and remember which tasks needed help.

| TC ID | Do this | You are done when |
| --- | --- | --- |
| UAT-A1 | **1.** Approve the lecturer application of "UAT Applicant One" and reject "UAT Applicant Two" with any reason | Neither is pending |
| UAT-A2 | **2.** In the reports: dismiss the report on "Subnetting made simple"; hide "Writing good user stories"; hide "Copied exam answers (hidden)" and suspend its author | No open reports remain and the author is suspended |
| UAT-A3 | **3.** Find the user Priya Nair, restrict the account, then reinstate it | The account is active again |

Then fill in the form, choosing the role "Student acting as administrator". The feed comparison and some questions do
not apply and are skipped by the form.

## Facilitator

After `vp run demo:reset`, start `vp run demo`, then in a second browser profile:

1. Register two lecturer accounts with made-up details, display names "UAT Applicant One" and "UAT Applicant Two".
2. Sign in with the Student 2 login (Priya Nair), open "Writing good user stories", choose **More actions > Report**,
   reason **Spam**, and send.
3. Log out of that profile. Sign the respondent's window in with the administrator login. Logins:
   [UAT README](../README.md#uat-seed-82).
