# 0123 - Plain Email labels; lecturers choose a faculty (#222, FR34, 6 Dec 2026)

- **Context:** the login and register forms said "APU email". On 6 Dec the owner asked: "For both the login and
  register popup, remove APU email, and just keep it as email, as the platform is to be accessible to all." Lecturers
  have no programme, so the owner chose that lecturers select their faculty instead.
- **Decision:** user: the label is "Email" and no APU-only wording remains in the Welcome page or the guest prompt
  (the server never checked the domain). A lecturer (registering, or with a pending or approved lecturer status;
  a rejected one is a student again) picks a faculty from the list in `shared/src/faculties.ts`; students keep the
  catalogue programme. The value is stored in the existing `programme` column, so there is no migration. The server
  checks a faculty for lecturers and a catalogue programme for everyone else, and either may re-save the value the
  account already holds (as ADR 0120's catalogue change already allowed for programmes). The UAT seed gives its
  lecturers a faculty, and re-running it updates lecturers seeded before this change. Recorded as FR34 (FR33 was the last).
  - The catalogue holds programmes only, so the nine faculties are a new list fixed in code, one per area of the
    catalogue. Admins can add programmes to the catalogue but not faculties; a new faculty is a code change.
- **Alternatives:** a faculty column (rejected by the issue: no split); deriving faculties from programme names
  (rejected: names are free text).
- **Reversibility:** High: no schema change; lecturers' stored faculty stays readable as text.
- **Tests:** AUTH-TC25, USR-TC30, CLI-TC126 (new).
