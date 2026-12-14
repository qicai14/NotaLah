# Lighthouse accessibility evidence (#81)

Method: `vp run test:lighthouse` starts the same stack as the E2E suite (Docker Postgres, `notalah_test_81` migrated and
reseeded by `server#uat:reset`, Vite dev server, AI stub), then `scripts/lighthouse-evidence.mjs` runs Lighthouse 13.6.0
(accessibility category only, headless Chromium from Playwright, Lighthouse default settings, which emulate a mobile device) once per page.
Signed-in pages use the session cookie of a real login as the seeded UAT user, and the run fails if a signed-in page is
redirected. Results: [`lighthouse.json`](lighthouse.json). Re-run on 14 Dec 2026 (commit 4f544bf, three runs, identical scores), Windows 11, AMD Ryzen 9 3900X, 16 GB. The first run was on 3 Dec 2026 (Ryzen 3 3300X).

| UAT page | URL | Signed in as | Final path | Accessibility score | Failed audits |
| --- | --- | --- | --- | --- | --- |
| Log in | `/login` | guest | `/login` | 100 | none |
| S3 feed (guest) | `/` | guest | `/welcome` | 100 | none |
| S4 search | `/search` | guest | `/search` | 100 | none |
| S2 editor | `/notes/new` | daniel | `/notes/new` | 100 | none |
| S5 messages | `/messages` | daniel | `/messages` | 100 | none |
| L2 feed | `/` | aisha | `/` | 100 | none |
| A2 reports | `/admin/reports` | admin | `/admin/reports` | 100 | none |

Notes:
- L2 feed: on 3 Dec the score was 96. On the phone layout the white action-rail counts sit over a near-white (`#f8fafc`) slide from the seed of #188
  (contrast 1.04); the 14 Dec runs no longer show the failure. The run before that seed, with the desktop viewer of #185, scored 100; the phone layout is not changed
  by #185.
- The spec runs the script with `node --import tsx`, because the UAT seed it takes the accounts from uses extensionless
  imports.
- A guest opening `/` is sent to `/welcome`, so that row measures the welcome page.
- Lighthouse checks one page state. The interactive states (open dialogs, editor panels, chat threads) are covered by the
  axe checks in the E2E suite (`e2e/helpers/axe.ts`, zero serious or critical violations), so the two are complementary.
- The measurement runs against the Vite dev server, which is fine for an accessibility score; do not read performance
  numbers from it (the performance category was not run).
