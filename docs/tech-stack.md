# NotaLah tech stack

Versions are the exact pins in `package.json`, `client/`, `server/`, `shared/` and the `catalog:` block of
`pnpm-workspace.yaml` (read 2 Dec 2026). The IR §1.5 stack (React, Vite, TypeScript, Tailwind, Node.js, Express,
PostgreSQL, Socket.io, JWT, Passport.js) is kept. Requirements: [`SPEC.md`](SPEC.md).

| Layer | Choice and version | Decision |
|---|---|---|
| Runtime and package manager | Node 24.22.0 (`.node-version`, engines `^24.22.0`); pnpm 12.14.0 workspaces | [0101](adr/0101-pnpm-monorepo-on-vite-plus.md), D61 |
| Build, lint, format, test runner | Vite+ 1.3.0 (`vp`; Vite core `@voidzero-dev/vite-plus-core` 1.3.0), Vitest 5.0.5, TypeScript 7.0.2 | [0101](adr/0101-pnpm-monorepo-on-vite-plus.md), D61 |
| Client UI | React 19.3.1, React Router 7.18.4, Tailwind CSS 4.3.3, Radix UI 1.8.1 with shadcn/ui patterns, lucide-react 1.58.0 | [0102](adr/0102-three-tier-rest-api-with-socket-io.md), [0095](adr/0095-apple-neutral-theme.md), `client/DESIGN.md` |
| Client state and editor | Zustand 5.0.15; TipTap 3.32.0 for rich text in slide text boxes | [0106](adr/0106-slide-note-deck-schema-in-shared.md), D56 |
| Client file import (AI) | mammoth 1.13.0 (.docx), pdfjs-dist 6.5.438 (.pdf), both lazy-loaded in the browser | [0100](adr/0100-file-import-limits-and-browser-extraction.md) |
| Shared | `@notalah/shared`: deck schema and design data, zod 4.6.7 | [0106](adr/0106-slide-note-deck-schema-in-shared.md) |
| Server | Express 5.3.0, zod 4.6.7, helmet 8.3.0, cors 2.8.6, compression 1.8.2, express-rate-limit 8.7.1 (Postgres store) | [0102](adr/0102-three-tier-rest-api-with-socket-io.md), D40 |
| Authentication | passport 0.7.0, passport-local 1.0.0, passport-jwt 4.0.1, jsonwebtoken 9.0.3, bcryptjs 3.0.3; JWT in an httpOnly cookie plus a CSRF header | [0104](adr/0104-jwt-cookie-with-csrf-header.md), D35 |
| Content safety and media | sanitize-html 2.18.1; multer 2.5.0 and sharp 0.35.5 (images); ffmpeg for video (installed in the `Dockerfile`; local version unverified) | D54, D59, D67 |
| Data | PostgreSQL 17 (`postgres:17-alpine` in `docker-compose.yml`), pg 8.23.1, parameterised SQL, quoted UPPERCASE `_T` tables | [0103](adr/0103-plain-sql-migrations-with-dbmate.md) |
| Migrations | dbmate 2.36.0, plain SQL in `server/db/migrations/` (19 files) | [0103](adr/0103-plain-sql-migrations-with-dbmate.md), D11 |
| Real-time | socket.io 4.8.4 and socket.io-client 4.8.4 on the API's port, cookie-authenticated handshake | [0102](adr/0102-three-tier-rest-api-with-socket-io.md), [0109](adr/0109-note-anchored-messaging.md), [0088](adr/0088-socket-cut-before-expiry.md), D50 |
| Ranking | Deterministic heuristic, constants in `server/src/features/ranking/config.ts`; no AI or ML | [0105](adr/0105-deterministic-feed-ranking-heuristic.md), [0089](adr/0089-reweight-for-nfr3.md) |
| AI | Any OpenAI-compatible chat API set by `AI_BASE_URL`, `AI_API_KEY`, `AI_MODEL` (the R28 spec names Groq; the live value is in `.env`, not read, so unverified) | [0107](adr/0107-ai-assistant-optional-and-bounded.md), [0093](adr/0093-ai-free-tier-caps-and-token-reservation.md), [0094](adr/0094-ai-assisted-label-signed-token.md) |
| External services | Jamendo (music), Unsplash (stock photos), Cloudflare R2 via aws4fetch 1.0.20 (optional storage driver) | D73, D60, D57 |
| Observability | pino 10.4.0, pino-http 11.0.0; Sentry `@sentry/node` and `@sentry/browser` 11.8.0 (off without a DSN) | D64, D77 |
| Unit and integration tests | Vitest 5.0.5, Supertest 7.3.1, `@vitest/coverage-v8` 5.0.5; React Testing Library 16.3.3, user-event 14.6.8, jsdom 30.1.3 | D42, `docs/conventions/testing.md` |
| End-to-end and accessibility | Playwright 1.64.1, `@axe-core/playwright` 4.14.0, Lighthouse 13.6.0; AI stub in `e2e/stub-ai/` | D39, #81 |
| Mutation and load | Stryker 10.1.1 (`@stryker-mutator/vitest-runner`); k6 for load (`load/k6/`, installed separately) | #156, D80 |
| Architecture rules | dependency-cruiser 18.9.0 inside `vp run check` | [0110](adr/0110-dependency-cruiser-architecture-rules.md) |
| CI | GitHub Actions on Node 24: `ci.yml` (verify, cage, crap, mutation, audit), `mutation-nightly.yml`, `purge.yml` | D39 |
| Deployment (optional, off) | `Dockerfile` (Vite+ image), `render.yaml` (Render), Cloudflare Pages Function proxy in `client/functions/`, `deploy.yml` | [0108](adr/0108-local-first-demo-deploy-optional.md), D74, D77, D82 |
| Local demo | Docker Postgres, `vp run demo:reset` then `vp run demo` (Vite on :5173 proxying to Express on :4000) | [0108](adr/0108-local-first-demo-deploy-optional.md) |

Not in the stack: no ORM (plain SQL), no state library beyond Zustand, no Yjs (real-time co-editing cut).
