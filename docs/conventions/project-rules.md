# Project rules

These come from the Investigation Report (IR) the project is marked against.

- **Scope** is the IR's functional requirements (`../FYP_Resources/IR/Mine/*_IR.md` §3.3.3). Cutting or shrinking one
  needs a technical reason and the user's agreement. Additions must serve the four objectives and get an ADR.
- **Stack is fixed** (changing it means rewriting the report): React + Vite + TypeScript + Tailwind, Node + Express,
  PostgreSQL, Socket.io, JWT in an httpOnly cookie + Passport, versioned migrations. Toolchain Vite+ with pnpm.
- **AI**: the feed ranking stays a heuristic with no ML. AI appears only as the approved optional aids (editor
  assistant, photo import, dictation) and never beyond a provider's free tier.
- **Local first**: the local stack is what the demo and submission use. Live deployment is optional (D82); a deploy
  change must never alter local behaviour or add a required local env value.
  - Live deploy is the owner's personal goal and stays unmarked. If it is ever attempted, it uses free hosting only (D74).
    Fly.io is not free (owner), so it is ruled out. Render's free tier is the preferred candidate to research.
  - Free-tier limits (spin-down, database retention), Socket.io and Postgres fit, and the Pages proxy, `CLIENT_ORIGIN` and
    cookie settings are for a dedicated session. That session uses the researcher agent and checks each limit against
    official docs before relying on it.
  - Exception for the expert round (ADR 0116, 3-4 Dec 2026): a free Render deploy for up to 3 named experts, torn down
    after UAT. Runbook at the end of this file. Local behaviour is unchanged.
- **Ask the user before**: scope changes, paid services, new keys, deleting user files, repository settings.
- **Report drafts** stay in Markdown in `../FYP_Submissions/drafts/` until the final .docx pass.
- **Diagrams** are Mermaid text, never PlantUML.

## Expert deployment runbook (ADR 0116)
Free tier only, experts only, timebox 3-4 Dec 2026; the AI caps stay on. Fallback if anything fails: the experts test on
the owner's localhost like the other participants. Shape: one Render Docker web service (API, Socket.io and the built
client on one origin, `SINGLE_ORIGIN=true`) plus a free Render Postgres, both from `render.yaml`. Limits checked against
render.com/docs/free and /docs/blueprint-spec on 3 Dec 2026.

Free-tier limits to tell the experts: the service sleeps after 15 idle minutes and takes about a minute to wake (the
first page load is slow); the disk is wiped on every restart, so uploads live in R2, not on the service; 750 instance
hours a month; the free Postgres is 1 GB with no backups and **expires 30 days after creation** (14 more days to
upgrade, then it is deleted), one free database per workspace. There is no pre-deploy command on the free plan, so the
image's CMD (not a Render `dockerCommand`, whose quotes are not stripped) runs `dbmate up` before the server. The
dashboard Docker Command field must be empty.

Owner steps (the agent did none of them):
1. Create a Render account, connect the GitHub repo `qicai14/NotaLah`, and create a Blueprint from `render.yaml` on
   `main` once the PR is merged. Render creates `notalah-db` and `notalah-expert` and asks for the `sync: false` values.
2. Type those values in the Render dashboard only, never in the repo or chat. Required: `R2_ACCOUNT_ID`,
   `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` (the D60 bucket; the server refuses local disk in
   production). Optional, empty switches the feature off: `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL`,
   `UNSPLASH_ACCESS_KEY`, `JAMENDO_CLIENT_ID`, `SENTRY_DSN`. `JWT_SECRET` is generated, `DATABASE_URL` is linked and
   `CLIENT_ORIGIN` defaults to Render's `RENDER_EXTERNAL_URL`. The usage caps in `render.yaml` can only be lowered.
3. After the first deploy open `https://<service>.onrender.com/api/health` (expect `status: ok`) and `/api/health/db`,
   then load the site and register once to check the cookie. First deploy only: the log must show `dbmate` applying the
   migrations (Render's internal connection string makes TLS optional and has no `sslmode`; if dbmate or the server
   cannot connect, that is the first suspect). Also check the client IP seen by the rate limits: add `DEBUG_PROXY=1`,
   redeploy, open `/api/health` from your browser and confirm the log's `ip` is your address, not Render's; then remove
   `DEBUG_PROXY` (ADR 0116 assumes `TRUST_PROXY=1` gives the real client IP behind Render's proxy).
4. Lecturer accounts (D6: a lecturer registers as pending and an admin approves). The database is private-network only
   (`ipAllowList: []`). Create the one admin from your machine like this: in the Render dashboard, the database,
   Networking, add your current IP as a temporary entry; copy the **external** connection string (Connections) into the
   shell variable for this one command only, never into a file; run the command; then **remove the IP entry**.
   Give the password without leaving it in shell history: set `HISTCONTROL=ignorespace` and start the line with a
   space, or `read -s ADMIN_PASSWORD` first and export it. Render's web Shell (Shell tab) would avoid the IP entry, but
   it was not confirmed for free web services, so check the tab first. The command, with the three `ADMIN_*` values and
   `DATABASE_URL` set in the environment (the external URL needs `?sslmode=require`; the admin password needs 12+
   characters with upper case, lower case and a digit): `vp run server#admin:create`.
   The researcher creates each expert's lecturer account: register it on the deployed site with a staff ID, then
   sign in as the admin and approve it. Send the login to the expert separately; the expert does not self-register
   (see `docs/testing/uat/cards/expert.md`).
   Seed content (ADR 0124): the feed starts empty, so run `uat:seed` once with the same temporary IP entry. The seeded
   accounts cannot be logged into, and your admin and expert accounts are left alone. In PowerShell:
   `$env:DATABASE_URL = (Read-Host -MaskInput 'External DB URL') + '?sslmode=require'; $env:UAT_PASSWORD = [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(24)); $env:STORAGE_DRIVER = 'r2'`,
   then `vp run server#uat:seed`, then `Remove-Item Env:DATABASE_URL, Env:UAT_PASSWORD, Env:STORAGE_DRIVER`. Seeded
   images land under `i/` in the R2 bucket. The seed adds 3 open reports and one hidden note, visible in admin views.
   The R2 bucket and keys come from the root env file (`server/src/lib/env.ts` loads it with `process.loadEnvFile`;
   shell variables win). That file must hold the same R2 bucket and keys as the Render service, or the seed fails at
   env validation.
   Never run `demo` or `demo:reset` against the Render database.
5. Send the experts the URL with the consent text and form from the UAT pack; warn them about the first-load delay.
6. Tear down right after UAT: delete the web service and the database in the dashboard (it holds expert data), delete
   the R2 objects the round created (including the seeded images under `i/`),
   rotate or delete the AI and R2 keys entered, and record the date in `docs/HANDOVER.md`.
