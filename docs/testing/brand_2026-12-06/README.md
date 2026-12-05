# Brand mark and Welcome page check (#212, 6 Dec 2026)

Dev server on a spare port, Chrome via agent-browser.

- `landing-1440.png`, `landing-375.png`: Welcome, light, full page. `rail-1440.png`: the rail wordmark as a guest.
- axe-core 4.14.0, all rules: Welcome at 1440 and 375 px, Login at 1440 px and Register at 375 px (dark theme):
  0 violations.
- Contrast of the brand pairs: UI-TC10 in `client/src/theme-contrast.test.ts`.
