# 0120 - Module catalogue across faculties and a varied seed (#211, 6 Dec 2026)

- **Context:** before UAT the owner saw plain portrait notes on the desktop feed and a catalogue of computing modules
  only. The plain notes and a junk "Test note 1" were rows in the development database `notalah` (left by the seed from
  before #186, which prefixed titles "UAT:" and made every note 4:5), served because the app ran with `vp run dev`.
  `notalah_demo` holds none of them. `/api/feed` returns each note's stored aspect, so no feed code changed.
- **Decision:** user: keep the Module concept (no rename to Topic) and widen the catalogue to all APU faculties.
  - A new migration adds 12 modules with made-up codes in the APU style, for 24 in all. The 12 `CT` computing modules
    stay: notes and tests refer to them.
  - The UAT seed adds eight notes from other faculties by four new student accounts (`uat/faculty.ts`). The notes of
    the three UAT modules keep their module: their content, the student card and the replay depend on it.
  - Notes open on cover slides in eight looks and eight palettes (`uat/covers.ts`). The generated notes' 16:9 share
    rises so that about nine in ten published notes are landscape; no random draw was added, so their modules, hashtags,
    ages and engagement are unchanged.
  - The replay (ADR 0117) seeds without the faculty notes (`seedDevPartition`), so its figures still describe it. The
    seed UAT participants see has those eight extra notes. The student and lecturer cards now follow all eight seeded
    authors, so Feed and Following still list the same notes.
- **Alternatives:** move existing generated notes to the new modules (rejected: changes the measured partition and the
  modules the student card offers); delete the `CT` modules (rejected: existing rows and tests use them); a code change
  to hide old rows (rejected: the development database is the owner's data).
- **Reversibility:** High: seed files are data; the migration has a down step that works while no note uses the new
  modules.
- **Tests:** OPS-TC38 (new); OPS-TC21, OPS-TC22, AUTH-TC17, ADM-TC22 updated.
