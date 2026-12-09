# 0124 - Seed demo content on the expert deployment (6 Dec 2026, amends 0116)

- **Context:** the Render expert deployment (ADR 0116) started with an empty feed, so a first-time expert saw no notes.
  On 6 Dec the owner decided: "i would like the seeded data to be here, so that first time user can see content upon
  trying". The runbook had forbidden `uat:seed` against the Render database.
- **Decision:** run `uat:seed` once against the Render database from the owner's machine, with the procedure in the
  runbook (`docs/conventions/project-rules.md`, since moved to `docs/guides/render-expert-deploy.md`). It uses a temporary IP allow entry that is removed afterwards, the
  external URL with `?sslmode=require`, and `STORAGE_DRIVER=r2` with the service's R2 keys, so seeded images land in
  the service's bucket. `UAT_PASSWORD` is a random throwaway value generated in the shell, never shown or kept. Done
  on 6 Dec. `demo` and `demo:reset` stay forbidden against Render.
- **Risk handling:** the seeded accounts have an unknown bcrypt password, so nobody can log into them. The
  owner-created admin and expert accounts were untouched (`ON CONFLICT DO NOTHING`). The seed also adds 3 open reports
  and one hidden note, which show only in admin views.
  The seed also inserts `admin@gmail.com` with the throwaway password, which applies to every seeded role. If the
  owner's admin uses that email (it does on this deployment), `ON CONFLICT DO NOTHING` keeps the owner's account.
  Otherwise the seed adds an extra admin that nobody can log into.
- **Alternatives:** leave the feed empty (experts see nothing on first load); add a content-only seed mode (needs
  code, and the existing seed already gives the varied content of ADR 0120).
- **Consequences:** seeded images live in R2 under `i/`. Teardown deletes the R2 objects the round created, so it
  must include these.
- **Reversibility:** High: drop the database at teardown and delete the `i/` objects.
