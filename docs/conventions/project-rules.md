# Project rules

These come from the Investigation Report (IR) the project is marked against.

- **Scope** is the IR's functional requirements (`../FYP_Resources/IR/Mine/*_IR.md` §3.3.3). Cutting or shrinking one
  needs a technical reason and the user's agreement. Additions must serve the four objectives and get an ADR.
  Until submission (16 Dec 2026) scope is frozen to fixes and report work.
- **Stack is fixed** (changing it means rewriting the report): React + Vite + TypeScript + Tailwind, Node + Express,
  PostgreSQL, Socket.io, JWT in an httpOnly cookie + Passport, versioned migrations. Toolchain Vite+ with pnpm.
  Dependencies use exact pins; list app-library major upgrades for the user before applying them.
- **AI**: the feed ranking stays a heuristic with no ML. AI appears only as the approved optional aids (editor
  assistant, photo import, dictation) and never beyond a provider's free tier.
- **Local first**: the local stack is what the demo and submission use. Live deployment is optional and unmarked, free
  tiers only (D74, D82); a deploy change must never alter local behaviour or add a required local env value. The only
  deployment was the Render expert copy: [runbook and teardown](../guides/render-expert-deploy.md).
- **Terms**: "Module" is the course unit in UI and code (`MODULE_T`, `mod_*`); "Subject" means a post's hashtags.
  Seed modules span all faculties with made-up codes, never real APU codes.
- **Ask the user before**: scope changes, paid services, new keys, deleting user files, repository settings.
