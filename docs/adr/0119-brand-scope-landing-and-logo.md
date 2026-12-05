# 0119 - Brand mark and Fable-style landing, scoped to Welcome and the logo (#212, 6 Dec 2026)

- **Context:** NotaLah had no brand mark (a blue "N" tile) and a plain Welcome page. The owner wanted a brand after
  Fable's "literary reading nook" style (refero style ab650279): cream paper and ink, big serif headlines, full-bleed
  forest and sky bands, pill buttons, flat illustrations. The report's wireframes and Chapter 5 screenshots are built
  on the Apple-neutral app design (ADR 0095), so a full restyle would make them stale.
- **Decision (agreed with the owner):** apply the brand ONLY to the signed-out Welcome page and to the logo/wordmark.
  Every other screen keeps ADR 0095. The mark is a hand-written SVG: an open cream book with a sky pencil on a forest
  tile, with its own ground so one version serves light, dark and the cream page, and it reads at 16 px. The wordmark
  sets "NotaLah" in Fraunces (self-hosted `@fontsource-variable/fraunces`, opsz axis). Fable's headline face, Heldane
  Display, is paid; Fraunces is Fable's own free fallback. Brand colours are fixed `--color-brand-*` tokens and
  `font-display` in a separate `@theme` block of `client/src/index.css`; only `Logo.tsx` and `Welcome.tsx` use them.
  The Welcome page stays cream in dark mode (the brand has no dark variant); its phone still follows the theme, and the
  Login and Register dialogs keep the app tokens. `public/favicon.svg` and `public/apple-touch-icon.png` are the mark.
- **Alternatives:** brand the whole app (stales the report's wireframes and screenshots); a `.brand` class that
  overrides the app tokens on Welcome (the phone preview and dialogs inside it would change with them); Google Fonts at
  runtime (breaks local-first and the CSP's `font-src 'self'`).
- **Reversibility:** High. One token block, one component, one page and two icon files.
- **Tests:** UI-TC10 (brand text pairs meet AA; the pencil meets 3:1 on the tile). UI-TC2's axe run covers Welcome.
- **Report impact:** wireframe 01 (Welcome), the Chapter 5 Welcome screenshot, and any screenshot that shows the rail
  logo or the browser tab icon.
