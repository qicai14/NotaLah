# 0113 - Desktop-centric notes, 16:9 by default (#185, 2 Dec 2026)

- **Context:** New notes defaulted to 4:5, the note page capped its column at `max-w-3xl` (a 16:9 slide rendered
  654x368 px in a 1440x900 window) and feed cards were 9:16 on desktop, so most notes looked small and portrait. UAT
  runs 5-9 Dec on desktop.
- **Decision (owner, 2 Dec):** NotaLah is desktop-centric and new notes are 16:9. 4:5 and 9:16 stay selectable. On
  desktop the note page and feed cards size to each note's own aspect and use the available width and height:
  landscape fills the viewport area, portrait is centred with side margins. Mobile is unchanged and the feed stays a
  vertical scroll (IR). Existing notes keep their aspect; migration `20261202000001` only moves the column default.
  Justification: usability in UAT.
- **Alternatives:** keep 4:5 and only widen the viewer (landscape would still be opt-in); convert existing notes
  (rescales authors' layouts).
- **Reversibility:** High; a default value and layout classes. Notes created meanwhile keep 16:9.
- **Tests:** NOTE-TC96, CLI-TC105 and the viewer tests (CLI-TC106 on), E2E-TC9.
