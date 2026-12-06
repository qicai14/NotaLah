# 0122 - App-wide Fable theme: cream light mode, forest-green dark mode (#216, 6 Dec 2026)

- **Context:** ADR 0119 scoped the Fable palette to the Welcome page and the logo, and kept ADR 0095's Apple-neutral
  tokens everywhere else. On 6 Dec the owner asked for it app-wide: "I would like the theme of notalah to follow the
  fable colour scheme as well. I dont like the current plain white, especially in the editor, it feels like it is
  lacking depth, use the cream colour. Perhaps the dark mode can be the green."
- **Decision:** changes ADR 0095's colours and widens ADR 0119. Only the semantic tokens in `client/src/index.css`
  change; components keep their classes. The eight Fable colours stay in one `@theme static` block (`--color-brand-*`),
  and every token equal to one of them points at it with `var()`, so each Fable value is written once.
  - **Light:** Paper Cream `#f7f4ee` page; cards `#fcfaf6` and popovers `#fdfbf8` sit slightly lighter, inputs and
    chips (`surface` `#efeae0`, `surface-strong` `#e6dfd2`) slightly darker, the rail `#f2eee6`, the editor desk
    `#e2dace`. Ink `#161015` text; secondary text `#5e5650`, a warm graphite lighter than Fable's `#3f383d` so meta text
    still steps down from body text. Warm hairlines `#d6ccbb`, input borders `#8a8076`. Shadows are tinted warm brown
    (`--shadow-color: 28 24% 22%`).
  - **Dark:** deep forest `#0d2c23` page (darker than Forest `#064c37`, still clearly green); lifted greens for cards
    `#11332a`, popovers `#133629`, surfaces `#143a2e` and `#1c4838`; the rail `#0a251d` and the editor desk `#08201a` sit
    below the page. Paper Cream text; secondary text `#b7c6bc`; hairlines `#2b5646`, input borders `#7a988b`.
  - **Primary:** Forest `#064c37` in light (9.1:1 on the page, Paper text on it 9.1:1). In dark a light sky `#7cc2ea`
    (7.7:1 on the page, 5.3:1 on `surface-strong`) with dark green text on it. A lighter green was the alternative, but
    green on green has no hue contrast against the surfaces, so buttons, links and the focus ring would blend in; sky is
    Fable's second colour and the pencil on the logo, so forest and sky stay the brand pair. Brand Sky `#43a1d7` itself
    misses 4.5:1 on dark `surface` (4.4:1), hence the lighter tint.
  - **Status:** destructive `#b3261e` / `#ff8f80`, success `#17703a` / `#6fdc8c`, like `#d4183d` / `#ff6b84`; all pass
    AA as text (like as an icon, 3:1). There is no warning token in the app, so none was added.
  - **Editor:** the canvas is a desk one step darker than the page in both modes, the panels and bars are page-coloured,
    and the slide on the canvas uses `--shadow-float` instead of `--shadow-card`, so it reads as paper lifted off the
    desk. Slide, deck and code-block colours (`--slide*`, `--board-*`, `--code-block*`) do not change: a note's colours
    are the author's data.
  - **Welcome:** its ground, text and header pills now use the shared tokens (`background`, `foreground`,
    `muted-foreground`), so it follows the theme: cream in light as before, forest in dark. The forest band, the sky
    card with its plum button, the char footer and the drawn slide stay fixed brand colours. This replaces 0119's "Welcome
    stays cream in dark mode".
  - **Fraunces:** stays on the wordmark and Welcome only; in-app titles and headings keep Inter. The brief limits this
    change to tokens plus minimal fixes, and a serif in dense 17 to 22 px UI headings (feed captions, dialog titles,
    editor panels) would mean touching about sixteen page headers and the dialog title component. It can be a
    follow-up if the owner wants it after seeing the colours.
- **Alternatives:** keep white cards on cream (less depth, the owner's complaint); Graphite `#3f383d` as secondary text
  (too close to Ink for hierarchy); brand Sky or Forest as the dark primary (contrast or hue problems above); a near-black
  dark mode with green accents (the owner asked for green).
- **Reversibility:** High. Two token blocks, one test, a two-line shadow change in `Canvas.tsx` and Welcome's classes.
- **Tests:** UI-TC1 now resolves `var(--color-brand-*)` and covers 59 pairs (primary as text on `surface-strong` and
  `accent`, `muted-foreground` on the editor desk, the ring on the rail, accent and desk, input borders on the rail).
  UI-TC3 and UI-TC10 unchanged. UI-TC2's axe run covers the screens.
- **Report impact:** every Chapter 5 screenshot, the Chapter 4 wireframes that show colour, the UI design text that
  describes the Apple-neutral palette, and the e2e copies in `docs/screenshots/81`.
