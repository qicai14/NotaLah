# 0116 - A free, timeboxed Render deployment for the three experts only (changes D82, 3 Dec 2026)

- **Context:** D82 and ADR 0108 made live deployment optional and off; the demo and submission run locally. ADR 0115
  (3 Dec) has up to 3 named experts test a deployed copy in their own time with lecturer accounts. The existing
  deploy path (Cloudflare Pages proxy, Neon, R2, GitHub secrets) needs four accounts, and the server refuses to start in
  production without `PROXY_SECRET`.
- **Decision:** Deploy for the experts only, on free tiers, timeboxed to 3-4 Dec 2026, then tear it down. One Render
  free Docker web service serves the API, Socket.io and the built client on one origin (`SINGLE_ORIGIN=true`, so the
  cookie is first-party and no proxy secret is needed), with a free Render Postgres. Migrations run in the start
  command (`dbmate up`) because the free plan has no pre-deploy command. Uploads stay in R2, which the production guard
  still requires. The AI and usage caps stay on, with lower per-day values in `render.yaml` (env can only lower a cap).
  The owner creates the account and types every key in the Render dashboard; the repo holds only `sync: false`
  declarations. Fallback: the experts test on the owner's localhost like the other participants.
- **What it changes in D82:** live deployment is no longer "off" for this round only. It stays unmarked, optional and
  free-only; the local path is unchanged and no local env value becomes required. The Pages-proxy layout (D74, D77) is
  not used for this round; `render.yaml` now describes the single-origin layout and `deploy.yml` skips itself without
  its secrets.
- **Alternatives:** keep Pages + Neon + R2 (four accounts for three testers); a Render static site rewriting to the API
  (cannot add the proxy secret header, WebSocket pass-through unverified); local disk instead of R2 (wiped on every
  sleep, so uploaded images would vanish); a paid plan (ruled out by D74).
- **Consequences:** The service sleeps after 15 idle minutes (about a minute to wake). The free Postgres expires 30
  days after creation, has no backups and holds expert data, so it is deleted at teardown. `SINGLE_ORIGIN` trades the
  proxy secret for exactly one trusted hop (`TRUST_PROXY=1`, enforced); direct calls to the onrender.com URL are the
  normal path, so per-IP limits rely on Render's forwarded address. The image now also builds the client and
  carries a checksum-pinned dbmate binary.
- **Assumptions to verify on the first deploy:** `TRUST_PROXY=1` yields the real client IP behind Render's single proxy
  (checked with `DEBUG_PROXY=1`, runbook step 3); the internal database connection works without `sslmode` (Render
  makes TLS optional there). The Render Postgres accepts private-network connections only (`ipAllowList: []`).
- **Reversibility:** High: delete the Render service and database; revert `render.yaml`; the flag is off by default.
- **Tests:** DEP-TC24 (env guards for `SINGLE_ORIGIN`), DEP-TC25 (static client served with its headers, `/api`
  untouched).
- **Amended 6 Dec (ADR 0124):** `uat:seed` is now allowed against the Render database, by the runbook procedure.
