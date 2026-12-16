# NotaLah requirements spec

Spec of record: the Interim Report (IR), Tables 14 and 15 (FR1-FR18, NFR1-NFR5), in
`../FYP_Resources/IR/Mine/MR_LIM_QI_CAI_TP072229_APU3F2605SE_SE_IR.docx`. This file adds every later change and its
status. Status was checked on 2 Dec 2026 against the code on `main` (branch `docs/realign-state-roadmap`) and the
results column of `docs/chapter4/4.5_test_cases.md` (678 Pass, 1 Fail, 3 N/A). Scope is frozen (2 Dec, user).

## Purpose and scope

NotaLah is a web-based, peer-to-peer academic note platform for students, lecturers and administrators. It targets four
problems from IR §1.2: information overload from unverified material, poor content discovery, workflows split across
apps, and academic isolation. It offers a vertical feed ranked by a deterministic heuristic (no AI or ML, IR §1.5,
ADR 0105), search by module, hashtag and keyword, a slide-note editor, and messaging anchored to notes. It runs as a
local stack for the demo and submission (ADR 0108); a live deployment is optional and unmarked. Additions beyond the IR
are allowed when justified (supervisor meeting #1, 9 Oct) and are numbered FR19 onward (ADR 0092).

Status values: **built** (code and passing TCs), **partial** (some of it is built or evidenced), **not built**,
**cut** (dropped by a recorded decision). Evidence names the server module (`server/src/features/<f>/`), the client
route, and TC IDs from `docs/chapter4/4.5_test_cases.md`. UAT results do not exist yet; every UAT row in
`docs/testing/traceability.md` is pending.

## Requirements

### IR functional requirements (Table 14)

| ID | Requirement | Source | Status | Evidence | Notes |
|---|---|---|---|---|---|
| FR1 | A lecturer can review a student note and mark it verified | IR | built | `verification/` (`POST/DELETE /api/notes/:id/verify`); VER-TC7, ADM-TC9, E2E-TC5 | Implemented as a lecturer "Super Like" with a remark (D26). A content edit after verification shows "edited since verification" until the lecturer confirms. |
| FR2 | Verified material shows a visible indicator | IR | built | `client/src/features/feed/NoteCard.tsx` (`VerifiedPill`), `components/LecturerBadge.tsx`; VER-TC9, VER-TC11 | |
| FR3 | Ranking uses lecturer validation as the highest-weighted signal | IR | built | `ranking/config.ts` (w3 = 0.30, the largest weight); RANK-TC5, RANK-TC11, RANK-TC7 | In the IR, w1 and w3 were tied at 0.30. ADR 0089 lowered w1 to 0.24, so w3 is now strictly highest. |
| FR4 | Search by module code, hashtag or keyword, and course or programme name | IR | built | `search/repository.ts` (module code, name, programme; search document; hashtags); route `/search`; SRCH-TC4, SRCH-TC5, SRCH-TC7, E2E-TC4 | |
| FR5 | Search results return in under 3 seconds | IR | built | SRCH-TC10, OPS-TC13; `docs/testing/load/2026-10-22_local.md` | Every search under 3,000 ms at 1, 10 and 25 virtual users (worst 2,782 ms). See Known gaps for 50 users. |
| FR6 | A non-contact must be approved before they can message | IR | built | `messaging/` (`/api/message-requests/...`); MSG-TC4, MSG-TC6, MSG-TC7, E2E-TC7 | "Contact" became "friend" (mutual follow, D38). A non-friend's first message is a request. |
| FR7 | A message action on a note attaches the note to the conversation | IR | built | `messaging/repository.ts` (`msg_pst_id`, `noteVisibleTo`); MSG-TC4, MSG-TC15 | Only notes the sender may see can be attached. |
| FR8 | A built-in editor for formatted slide-style notes | IR | built | `client/src/features/editor/`, route `/notes/new`; `shared/` deck schema; NOTE-TC6, NOTE-TC8, NOTE-TC31, E2E-TC1 | Extended to a Canva-style editor (FR26). |
| FR9 | Note creation, resource sharing and messaging in one platform | IR | built | Editor, feed and `/messages` in one client; NOTE-TC6, MSG-TC4, ENG-TC1 | |
| FR10 | Public, contacts-only and private draft options with equal prominence at publish | IR | built | `client/src/features/notes/PublishDialog.tsx` (three identical radio cards); NOTE-TC5, NOTE-TC6, NOTE-TC7 | "Contacts only" is labelled "Friends only" (D38). |
| FR11 | Material is presented in a vertical scrolling feed | IR | built | `feed/`, route `/`; FEED-TC1, RANK-TC9, RANK-TC15, E2E-TC3 | Demo data: see Known gaps (feed reported empty when run locally). |
| FR12 | Free-text search of document contents | IR | built | `search/repository.ts` (GIN search document from slide text elements); SRCH-TC6, NOTE-TC35 | Covers note text. Imported files are not stored, so their raw contents are not searchable. |
| FR13 | Named group chats for coursework teams | IR | built | `messaging/routes.ts` (`groupName`, members routes); MSG-TC10, MSG-TC20 | |
| FR14 | Bookmark a note for later | IR | built | `engagement/` (`/api/notes/:noteId/bookmark`, `/api/bookmarks`), route `/saved`; ENG-TC10, ENG-TC19 | |
| FR15 | Filter material by lecturer and by academic term | IR | built | `search/`, `modules/` (`/api/terms`), `client/src/features/search/FilterSheet.tsx`; SRCH-TC8, SRCH-TC9, SRCH-TC14 | Restored after a proposed rework (D2 review, D47, D48). Filters live in search, not in the feed. The term control is hidden until an admin adds terms. |
| FR16 | Direct reply to a note | IR | built | `engagement/` (`/api/notes/:noteId/comments`); ENG-TC6, ENG-TC14 | Comments with one level of replies and @mentions (D5 review). |
| FR17 | Optional background audio on slide notes | IR | built | `music/` (Jamendo proxy, `/api/music/search`), editor `MediaPanels.tsx`; MUS-TC1, MUS-TC8, MUS-TC10 | Restored (D3 review, D43, D73). Needs `JAMENDO_CLIENT_ID`; without it the search answers 503. |
| FR18 | Peers or lecturers can annotate notes | IR | built | `annotations/` (`/api/notes/:noteId/annotations`); ANN-TC1, ANN-TC13 | Restored as text-anchored annotations (D4 review, D75, D79). IR priority was "Low, deferred". |

### IR non-functional requirements (Table 15)

| ID | Requirement | Source | Status | Evidence | Notes |
|---|---|---|---|---|---|
| NFR1 | Search returns within 3 seconds under normal load | IR | built | SRCH-TC10, OPS-TC13 | Met at UAT scale. SRCH-TC22 and SRCH-TC23 test the 300 ms stretch target and are traced to NFR9 (ADR 0112). |
| NFR2 | The interface works on desktop and mobile displays | IR | built | E2E suite at 1440 and 375 px with axe (`e2e/`); Lighthouse mobile emulation, all UAT pages 100 (`docs/testing/lighthouse.md`) | The 375 px screenshots are reviewed, not asserted. Not tested on a physical phone (unverified). |
| NFR3 | Verified and subject-relevant material ranks ahead of engagement alone | IR | built | RANK-TC13, RANK-TC33, RANK-TC34, SRCH-TC18 | Met on the labelled seed after ADR 0089 (verified 100%, relevant with V = 0 100%). |
| NFR4 | Fewer separate apps during a study session | IR | partial | MSG-TC4, MSG-TC15, MSG-TC25, NOTE-TC6 | The TCs show notes and messaging in one app. The apps-per-session measure is UAT only, and UAT has not run. |
| NFR5 | Re-evaluate the initial weights in UAT, especially w1 and w4 | IR | partial | `ranking/config.ts`; RANK-TC8, RANK-TC33; ADR 0089 | Re-weighted before UAT on a seed (w1 0.30 to 0.24, w4 0.15 to 0.21). The UAT re-evaluation the IR asks for has not happened (#86). |

### Additions beyond the IR

FR19 is fixed (user, 1 Nov, ADR 0092). **FR20 to FR33 and NFR6 to NFR10 are confirmed (owner, 2 Dec)**, numbered in the
order of Table 33 in `../FYP_Submissions/drafts/3.3.3.4_requirement_changes.md`, with FR31 to FR33 added after it. The owner told the supervisor about adding new FRs and NFRs beyond the IR as improvement features, and the supervisor agreed verbally (owner's account, 2 Dec; no written record). Rows for dropped ideas keep their R-number and get no FR number.

| ID | Requirement | Source | Status | Evidence | Notes |
|---|---|---|---|---|---|
| FR19 | An admin approves or rejects lecturer accounts | D6, D18, ADR 0092 | built | `moderation/` (`/api/admin/lecturer-applications`), route `/admin/lecturers`; ADM-TC9, ADM-TC10 | Stops users self-selecting the lecturer role and verifying their own notes. |
| FR20 | Follow users; a mutual follow makes friends | D9 review, D38 (R2) | built | `users/` (`/api/users/:id/follow`); USR-TC12, USR-TC13, USR-TC14 | Replaces approved contacts; defines "contact" for FR6 and FR10. |
| FR21 | A chronological Following feed tab | D38 (R3) | built | `feed/routes.ts` (`tab=following`); FEED-TC2, OPS-TC19 | |
| FR22 | Share a note by view or edit link, invite collaborators, request access, credit co-authors | D44, D46 (R30) | built | `collaboration/`, route `/share/:token`; COL-TC series (25) | One editor at a time (soft lock). Real-time co-editing (Yjs) was a stretch and is cut by the freeze. |
| FR23 | Guests can browse public notes, comments, profiles and search | D44, D45 (R31) | built | `optionalAuth` in eight routers, route `/welcome`; AUTH-TC21, AUTH-TC22 | Any write opens log in or register. Guests are rate-limited by IP. |
| FR24 | In-app notifications and @mentions | D5 review, D51, D70 (R8) | built | `notifications/`, route `/notifications`; NTF-TC series (25) | Live delivery over Socket.io. |
| FR25 | Block a user in either direction | D47, D49 | built | `users/` (`/api/users/:id/block`); BLK-TC series (14) | Hides notes and profiles; stops follows, messages, comments and collaboration. |
| FR26 | Canva-style slide editor: fixed boards, positioned elements, themes, uploaded and stock images | D31, D53, D56, D58, D69 (R21, R22) | built | `client/src/features/editor/`, `assets/`, `unsplash/`, `shared/` schema; NOTE-TC30, NOTE-TC35, STO-TC series | Extends FR8. Images stored locally or in Cloudflare R2. |
| FR27 | Short video on slides with a background processing pipeline | D32, D59, D67, D72, ADR 0091 (R29, R40) | built | `assets/video.ts`, `assets/worker.ts`; VID-TC series (15), OPS-TC20 | Frozen: fixes only (ADR 0091). Needs ffmpeg on the host. |
| FR28 | AI assistant drafts a deck from pasted text or an imported .txt, .md, .docx or .pdf | D33, D83, ADR 0085, 0100, 0107 (R28) | built | `ai/` (`POST /api/ai/outline`), `client/src/features/editor/importFile.ts`; AI-TC1 to AI-TC29, AI-TC41 to AI-TC45, E2E-TC8 | Reverses the IR §1.5 AI exclusion. Hidden when no `AI_API_KEY`. Output is an editable draft. |
| FR29 | AI rewrite, shorten and quiz-me on a text box | ADR 0085, 0107 (R28) | built | `ai/routes.ts` (`POST /api/ai/rewrite`, actions `rewrite`, `shorten`, `quiz`); AI-TC30 to AI-TC40 | |
| FR30 | Notes made with AI carry a signed "AI-assisted" label | ADR 0094 (R28, #116) | built | migration `20261106000001_ai_assisted.sql`, `ai/token.ts`; AI-TC46 to AI-TC55 | The label is not a ranking input (AI-TC54). |
| FR31 | Admins maintain the module, programme and academic-term catalogues | D7 modify, D37, D47, D48 (R4, R5) | built | `moderation/` (`/api/admin/modules`, `/api/admin/terms`), route `/admin/modules`; ADM-TC21, ADM-TC22, ADM-TC23 | Not in Table 33; supports FR4 and FR15. |
| FR32 | "Why this note?" shows each ranking score times its weight | D24 modify (R6) | built | `client/src/features/feed/WhyThisNote.tsx`; score components from `/api/feed`; panel on the feed card: CLI-TC104 | Not in Table 33. Answers IR §3.3.3.3 (show the ranking through its effects). |
| FR33 | Users report notes and annotations; admins resolve reports and restrict, suspend, reinstate or delete accounts | IR §1.5 scope text, D26 | built | `engagement/` (report), `moderation/` (`/api/admin/reports`, `/api/admin/users/:userId/:action`), routes `/admin/reports`, `/admin/users`; ADM-TC2, ADM-TC3, ADM-TC4, E2E-TC6 | IR §1.5 names admin moderation but Table 14 has no FR for it. Not in Table 33. |
| FR34 | Registration and login take any email; lecturers choose a faculty instead of a programme | ADR 0123 (owner, 6 Dec) | built | `auth/`, `users/`, `shared/src/faculties.ts`; AUTH-TC25, USR-TC30, CLI-TC126, CLI-TC127 | Addition after Table 33. The faculty is stored in the programme column. |
| R41 | Import a .pptx into the AI outline pipeline | D83, ADR 0085 | cut | AI-TC43 asserts .pptx is refused (`importFile.ts`) | ADR 0085 kept it "only if time remains". Cut by the owner on 2 Dec; listed as future work. |
| R35 | AI photo or handwritten page import | ADR 0085 | cut | none | Moved to Chapter 6 future work (29 Oct): no survey finding backs it. |
| R36 | AI dictation to slides | ADR 0085 | cut | none | Moved to Chapter 6 future work (29 Oct): no survey finding backs it. |
| NFR6 | Stop every metered feature before it exceeds a provider's free allowance | D57, D74 (R34), ADR 0093 | built | `usage/`, `/api/admin/usage`; USE-TC1 to USE-TC9, AI-TC11 to AI-TC13 | Caps at 80% of each free tier, with a kill switch. |
| NFR7 | Sessions use an httpOnly JWT cookie, a CSRF header on writes, rate limits and an idle sign-out | D35, D40, ADR 0104, #93 | built | `auth/`, `client/src/lib/activity.ts`; AUTH-TC13, AUTH-TC14, AUTH-TC16, CLI-TC93, CLI-TC95, CLI-TC96 | Replaces the Authorization header of the original design (D13 reversal). |
| NFR8 | The whole system runs on one laptop with no accounts or keys | D82, ADR 0108 | built | `vp run demo:reset`, `vp run demo`; E2E suite against local Postgres and an AI stub | Reported 30 Nov: feed empty locally and `db:up` / `UAT_RESET_DATABASE` failing in PowerShell (unverified here; see Known gaps). |
| NFR9 | Search and feed p95 under 300 ms at 10x the load seed (20,000 notes) | #78, ADR 0090, ADR 0112 | not met (1 of 2 TCs passing) | SRCH-TC22 Pass, OPS-TC19 Pass, OPS-TC20 Pass, SRCH-TC23 Fail | Internal stretch target set by #78, not in the IR. Keyword and Top search miss it. ADR 0112 (user, 2 Dec) keeps the code and revises the target in the report; it calls this the "NFR1 target" and sets no new figure. |
| NFR10 | No serious or critical accessibility violations on the UAT pages | #81 | built | `e2e/helpers/axe.ts`, E2E-TC2, UI-TC1 to UI-TC3; Lighthouse accessibility 100 on all UAT pages | Lighthouse ran on the dev server; performance was not measured. |

## Scope changes vs the IR

| Change | Type | Justification | Decision |
|---|---|---|---|
| FR15, FR17, FR18 | Proposed cut or rework on 9 Oct, restored 14 Oct | Each restoration removed the reason for the cut: an admin-owned term catalogue, a music catalogue with no uploads, slides rendered as selectable text | D2, D3, D4 reviews; D43, D47, D48, D73, D75 |
| "Contacts" become friends (mutual follows) | Changed definition (FR6, FR10) | The IR did not define how a contact is approved; a follow is familiar from social apps | D9 review, D38 |
| FR16 as comments with one-level replies | Narrowed form | Deep threads hide replies (Lieu, 2024) | D5 review |
| Ranking weights w1 0.30 to 0.24, w4 0.15 to 0.21 | Changed target (IR §2.3.4.7) | NFR5 asks for this re-evaluation; at the IR weights a relevant note with V = 0 reached no viewer's top 5 (RANK-TC34) | ADR 0089 (user, 29 Oct) |
| FR19 lecturer approval | Addition | Protects the lecturer-validation signal | ADR 0092 (user, 1 Nov) |
| FR20 to FR27, FR31 to FR34 | Additions | Each serves an IR objective (see Table 33) | ADR 0092; D-entries in the table above |
| FR28 to FR30 AI assistant | Addition that reverses IR §1.5 ("artificial intelligence components are completely out of scope") | Serves Objective 3 and FR8; kept out of ranking, search and moderation; labelled; capped; optional | D33, ADR 0085, 0107 (user, 29 Oct); verbal supervisor agreement to additions (owner's account, 2 Dec; no written record) |
| R35, R36 AI photo import and dictation | Cut to future work | No survey finding; each adds a provider, a key and cost-guard work | ADR 0085 |
| R41 .pptx import | Cut to future work | Kept only "if time remains"; scope frozen on 2 Dec | ADR 0085; owner decision 2 Dec |
| Video (FR27) | Addition, frozen | Built and tested; extending it would cost the R28 milestone | ADR 0091 |
| Real-time co-editing (Yjs) | Cut | December stretch goal; scope frozen | Backlog R30 note; freeze 2 Dec |
| Live deployment | Optional, off | IR §1.5 already limits deployment to conceptual research; deploy code exists (`render.yaml`, `.github/workflows/deploy.yml`) but no live site | D82, ADR 0108 |
| Free-tier only (NFR6) | New constraint | Owner decision to spend nothing. IR §1.5 says "no financial or budgetary constraints", which Table 33 reads as a no-budget constraint | D74, D57 |
| Search and feed p95 300 ms at 10x (NFR9) | Stricter internal target, then revised | Headroom beyond NFR1; keyword and Top search miss it, and no index removes the cost | #78, ADR 0090; ADR 0112 (user, 2 Dec: keep the code, revise the target in the report) |

## Known gaps and failing targets

| Gap | Evidence | Source |
|---|---|---|
| Keyword and Top search p95 742 ms and 735 ms at 10x seed, against the 300 ms NFR9 target. The IR NFR1 limit is 3,000 ms, which they meet. Cause: `ts_rank_cd` over about 18,000 matching rows; an index does not help | SRCH-TC23 (the only Fail in 4.5) | `docs/testing/load/2026-10-29_latency.md`, ADR 0090, ADR 0112, `docs/chapter6/limitations.md` |
| NFR4 and NFR5 wait on UAT, which has not run: one anonymous round of 20+ students and 1 lecturer plus an optional review by up to 3 experts, 5 to 9 Dec | `docs/testing/traceability.md` (all UAT cells pending) | ADR 0115 (supersedes 0111), #86 |
| At 50 virtual users search p95 was 4,727 ms, over the 3 s of FR5 and NFR1. Recorded as beyond UAT scale | SRCH-TC10 | `docs/testing/load/2026-10-22_local.md` |
| Feed reported empty when run locally; `db:up` and `UAT_RESET_DATABASE` reported failing in PowerShell. Not reproduced in this audit, so **unverified** | none | `run-logs/realign_2026-12-02/decisions_digest.md` (30 Nov, user) |
| FR8 survey figure: 19 of 32 (59.4%), per the raw survey export (owner, 10 Dec). The IR's 20 (62%) does not match the export; the discrepancy is noted in the report | IR Table 14; report draft Table 33 | `docs/OPEN_QUESTIONS.md` (20 Oct) |
| FR17 needs a Jamendo key and FR28 to FR30 an AI key; without them the features are hidden or answer 503 | `music/service.ts`, ADR 0107 | by design |
| Three N/A TCs: NOTE-TC47 and NOTE-TC48 (retired with the old editor adapter), STO-TC12 (opt-in live R2 smoke) | 4.5 results column | D56 |

## Related spec documents

- [`tech-stack.md`](tech-stack.md): the stack by layer, with versions and ADRs.
- [`ARCHITECTURE.md`](ARCHITECTURE.md): tiers, request flow, folder map.
- [`adr/README.md`](adr/README.md) (0084 onward) and [`DECISIONS.md`](DECISIONS.md) (D1-D83, frozen 25 Oct).
- [`specs/`](specs/): feature specs (R9 audio, R10 annotations, R21 editor data model, R28 AI assistant, R30
  collaboration, Sprint 4, Sprint D).
- [`chapter4/4.5_test_cases.md`](chapter4/4.5_test_cases.md) and [`testing/traceability.md`](testing/traceability.md)
  (generated from `testing/traceability-map.json`).
- [`../GLOSSARY.md`](../GLOSSARY.md) (Module vs Subject) and [`../client/DESIGN.md`](../client/DESIGN.md) (design system).
- [`OPEN_QUESTIONS.md`](OPEN_QUESTIONS.md), [`HANDOVER.md`](HANDOVER.md), [`PLAN.md`](PLAN.md).
- Requirement changes for the report: `../../FYP_Submissions/drafts/3.3.3.4_requirement_changes.md` (Table 33).
