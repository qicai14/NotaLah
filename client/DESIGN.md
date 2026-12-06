# NotaLah design system

The reference for every screen in `client/`. Built for R19 (D52): TikTok web on desktop (left rail, one centred
full-height card, action rail to its right) and TikTok mobile below 768 px (full-screen snap feed, bottom tab bar).
Light is the default; dark follows the system setting or the toggle in **More**.

Rule zero: **no raw colours in components.** Use the token classes below. A new colour means a new token in
`src/index.css` (both the `:root` and `.dark` blocks, plus a line in `@theme inline`), never a hex or a Tailwind
palette class such as `slate-500` or `indigo-600`.

## 1. Where things live

| What | File |
|---|---|
| All tokens (colour, type, radius, spacing, shadow, motion) | `src/index.css` |
| Theme preference (`system` / `light` / `dark`, stored as `notalah-theme`) | `src/lib/theme.ts`, pre-paint script in `index.html` |
| `cn()` (clsx + tailwind-merge that knows the type scale) | `src/lib/utils.ts` |
| shadcn/ui primitives (CLI-added, then tuned) | `src/components/ui/` |
| App shell: rail, tab bar, More menu, nav lists | `src/components/shell/` |
| Shared building blocks | `src/components/` (`Field`, `ConfirmButton`, `UserAvatar`, `VerifiedPill`, `AiAssistedBadge`, `LecturerBadge`, `Logo`, `NoteActions`) |
| Write state (pending + error) | `src/lib/useAction.ts` |
| Breakpoint hook | `src/hooks/useMediaQuery.ts` (`DESKTOP` = `(min-width: 768px)`) |

To swap the palette (for example from Google Stitch), edit only the two variable blocks at the top of `index.css` and
the Fable palette block (`--color-brand-*`) they point at.

## 2. Colour tokens

Fable (ADR 0122, after ADR 0119's brand): cream paper in light mode, deep forest green in dark mode. Depth comes from
layers: cards and popovers sit a step lighter than the page, inputs and chips a step darker, the rail and the editor
desk darker still. Forest is the light primary; a light sky is the dark primary, so actions stand out from green
surfaces. Tokens equal to a Fable colour are written as `var(--color-brand-*)` (section 9), so each value lives in one
place. Validation has no colour of its own; it is the neutral `VerifiedPill`.

| Class suffix | Light | Dark | Use |
|---|---|---|---|
| `background` / `foreground` | #f7f4ee Paper / #161015 Ink | #0d2c23 / #f7f4ee Paper | Page and body text |
| `surface` | #efeae0 | #143a2e | Inputs, chips, rail buttons, card footers, `VerifiedPill` |
| `surface-strong` | #e6dfd2 | #1c4838 | Active nav row, hover on surface, avatar fallback |
| `card` / `card-foreground` | #fcfaf6 | #11332a | Feed and note cards, a step above the page |
| `popover` / `popover-foreground` | #fdfbf8 | #133629 | Dialogs, sheets, menus, popovers |
| `muted-foreground` | #5e5650 | #b7c6bc | Secondary text (5.4:1 or more on every ground) |
| `border`, `input` | #d6ccbb, #8a8076 | #2b5646, #7a988b | Warm hairline dividers only; outlined control borders (3:1) |
| `primary` / `primary-foreground` | #064c37 Forest / Paper | #7cc2ea / #0d2c23 | Main action, focus ring, links, active tab icon, Super Like state |
| `secondary`, `accent` | #efeae0, #e9e3d8 | #143a2e, #18402f | Secondary buttons; hover fills |
| `destructive` / `destructive-foreground` | #b3261e / #fdfbf8 | #ff8f80 / #2a0603 | Errors, Delete, Report submit |
| `success` | #17703a | #6fdc8c | Confirmations |
| `like` | #d4183d | #ff6b84 | Filled heart only |
| `annotation` | sky 26 % | light sky 30 % | Annotated text on a slide (`::highlight(annotation)`, with a `primary` underline) and the quote chip in the panel; `--annotation-flash` is the stronger tint when a quote is clicked |
| `overlay` | 32 % warm brown | 70 % deep green | Scrim behind dialogs and sheets (light stays warm so the cream page does not go grey) |
| `media-backdrop` | Graphite #3f383d | #08201a | Letterbox around a slide in the phone feed and the slide box; `media` on it passes 4.5:1 |
| `rail` | #f2eee6 | #0a251d | Desktop left rail and the editor panel rail |
| `editor-canvas` | #e2dace | #08201a | The editor desk around the slide |
| `media` / `media-dim` | #ffffff / 50 % white (both themes) | same | Icons, dots and text drawn straight over a slide: the phone action rail, carousel arrows and dots. `media` is the current dot; `media-dim` the others. Always paired with `media-shadow` (below) |
| `slide` / `slide-foreground` | #ffffff | #1a1c23 | Slide content box (also `--slide-muted`, `--slide-quote`, `--slide-rule`, `--code-block*`). Deck-owned: never re-themed |

Write them as Tailwind classes: `bg-surface`, `text-muted-foreground`, `border-border`, `ring-ring/50`,
`bg-primary/90`. Opacity modifiers are fine; they still follow the token.

Contrast: body text and `muted-foreground` pass AA (4.5:1) on every ground, `surface-strong` and the editor desk
included, in both themes. `primary` passes 4.5:1 as text on every ground, `accent` and `surface-strong` included, and
`primary-foreground` on `primary` passes 4.5:1 (dark green text in dark mode). `input` and `ring` pass 3:1.
`src/theme-contrast.test.ts` checks every pair, resolving `var(--color-brand-*)`; add new pairs there.

## 3. Type

One family for the UI: **Inter Variable** (self-hosted via `@fontsource-variable`), system sans as fallback. In-app titles and headings stay Inter; **Fraunces** is only the wordmark and Welcome (section 9, ADR 0122). One exception: **Doto Variable** (`font-dot`, OFL) sets the word "Verified" in `VerifiedPill` and nothing else, never under 13 px; it uses 15 px at weight 900 because lighter or smaller dots wash out on a 1x screen.
Tracking tightens as size grows; these are built into the classes, so do not add `tracking-*` to them.

| Class | Size / line | Use |
|---|---|---|
| `text-display` | clamp(2.75rem, 6vw, 4.75rem) / 1, -0.04em | Welcome headline only |
| `text-headline` | 2rem / 2.25rem, -0.025em | Rare page heroes |
| `text-title` | 1.375rem / 1.75rem, -0.015em | Page titles, dialog titles, note title in detail |
| `text-title-sm` | 1.0625rem / 1.4rem | Card captions, feed tabs, section heads |
| `text-body` | 0.9375rem / 1.45rem | Default body (set on `<body>`) |
| `text-body-sm` | 0.8125rem / 1.25rem | Meta rows, buttons, labels |
| `text-caption` | 0.75rem / 1rem, +0.01em | Counts, chips, hints |

Slides use their own curated fonts (deck data, never UI type): Source Sans 3, Atkinson Hyperlegible, Lora, Merriweather,
Montserrat and JetBrains Mono, self-hosted from `@fontsource` in `index.css` (each woff2 downloads only when a slide, the Design
panel or the font list shows it). Ids and names live in `@notalah/shared` (`FONT_IDS`, `FONT_NAMES`); CSS stacks in `components/board/geometry.ts`.

Weights: 400 body, 600 labels and meta names, 700 headings and buttons, 800 display and the wordmark. Sentence case
everywhere; no all-caps labels. Use `tabular-nums` on counts and scores.

## 4. Radius, spacing, elevation

- Radius: `rounded-sm` 0.5rem (chips, menu items), `rounded-md` 0.75rem (inputs, nav rows), `rounded-lg` 1rem
  (menus, slide box), `rounded-xl` 1.25rem (mobile card, popovers), `rounded-2xl` 1.5rem (desktop card, dialogs,
  sheet top). Buttons and rail circles are `rounded-full`.
- Spacing: Tailwind's 0.25rem scale. Layout tokens: `w-rail` 15rem, `w-rail-collapsed` 4.5rem, `h-tabbar` 3.75rem,
  `h-topbar`/`pt-topbar` 3.5rem, `size-action` 3rem (rail buttons). Ordinary pages: `max-w-3xl px-4 py-6 md:px-8 md:py-10`
  (the shell adds this; do not repeat it).
- Halo on media: the `media-shadow` utility (a dark `drop-shadow` from `--media-shadow`) keeps `media` readable on a white slide. It is for icons and dots over slides only; never a column, scrim or gradient behind them.
- Shadows: `shadow-(--shadow-card)` for resting cards, `shadow-(--shadow-float)` for dialogs, sheets, popovers and the
  slide on the editor canvas (paper lifted off the desk). Both are tinted by `--shadow-color`: warm brown in light,
  green-black in dark. No other shadows (the shadcn menu and popover bases use `--shadow-float` too).
- Scrollbars: `html` sets `scrollbar-color: var(--input) transparent`, inherited by every scroller, so bars follow the theme. Ordinary shell pages (`main[data-gutter]`) also reserve the bar's gutter, so short and long pages share one left edge; it is dropped while a dialog locks the page.

## 5. Motion

- Tokens: `duration-(--duration-fast)` 120 ms (press, hover), `--duration-base` 200 ms, `--duration-slow` 320 ms
  (theme change, meters); easing `ease-(--ease-out-soft)`, critically damped, no bounce.
- Press feedback on pointer-down: buttons scale to 0.97 (`active:scale-[0.97]` is in the Button base), rail circles
  to 0.9. The heart uses `animate-pop` once when liked.
- Dialogs and sheets use shadcn's `tw-animate-css` enter and exit; a sheet leaves the way it came.
- `prefers-reduced-motion: reduce` collapses all durations globally (`index.css`), and the feed's up/down buttons
  scroll without smoothing. `prefers-reduced-transparency` drops the blur on translucent bars.

## 6. Components

| Need | Use | Notes |
|---|---|---|
| Button | `Button` (`@/components/ui/button`) | Variants: `default` (primary), `secondary`, `outline`, `ghost`, `destructive`, `link`. Sizes: `xs`, `sm`, `default` (40 px), `lg` (48 px, full-width form actions), `icon*`. Use `asChild` with `Link` for navigation. |
| Text input | `Field` | Label, hint, error with `aria-describedby`; `type="password"` gets Show/Hide. Reuse `inputClass` for a raw `<select>` or `<input>` (there is no shadcn Input/Label; use `Field`). |
| Programme picker | `ProgrammeSelect` | Already styled. |
| Modal | shadcn `Dialog` (`@/components/ui/dialog`), mounted with `open` and `onOpenChange={(o) => !o && onClose()}` | Always give a `DialogTitle` and `DialogDescription` (sr-only is fine). When the opener disappears (a menu item), pass a ref and focus it in `onCloseAutoFocus`, as `ReportDialog` does with `returnFocus`. |
| Bottom or side sheet | shadcn `Sheet` | `side="bottom"` on phones with `rounded-t-2xl border-t-0`, `side="right"` on desktop (`w-[26rem]`). Pick with `useMediaQuery(DESKTOP)`. |
| Menu | shadcn `DropdownMenu` | Items `h-10 rounded-sm`, icon `size-4` first. Disabled items for features not yet built. |
| Popover | shadcn `Popover` (+ `PopoverClose`) | `rounded-xl p-5 shadow-(--shadow-float)`. |
| Tooltip | shadcn `Tooltip` | Only for icon-only controls (the collapsed rail). `TooltipProvider` is in `AppShell`. |
| Avatar | `UserAvatar name src` | Initials fallback; decorative, so always show the name next to it. |
| Lecturer mark | `LecturerBadge` after a name | Blue check with sr-only text. |
| Verified note | `VerifiedPill by` | Neutral `surface` pill with a check, semibold text and "Verified" in `font-dot`; only for lecturer validation. |
| Delete with confirm | `ConfirmButton` | Inline "Are you sure?" instead of `confirm()`. |
| Note actions | `NoteActions` | `layout="rail"` (vertical, feed and note detail desktop) or `"bar"` (phone note detail). Handles guests. Below 768 px a `rail` drops the grey circles: only the avatar keeps its circle, the rest are bare 44 px icons in `media` with `media-shadow` and the count underneath (see Feed card). |
| Comments | `CommentPanel` | Fills its parent's height; `heading={false}` inside a sheet that has its own title. |

## 7. Patterns

- **Shell.** `AppShell` wraps every route except `/welcome`, `/login`, `/register`. Desktop: `LeftRail` (collapses to
  icons below 1280 px or when toggled; choice stored as `notalah-rail`). Phone: `BottomTabs` for signed-in users and a
  `MobileTopBar` (menu, logo, Log in for guests) on ordinary pages. The feed (`/`) and a note (`/notes/:id`) are
  full-bleed and draw their own header; add a path to `isFullBleed` in `AppShell.tsx` only for screens like them.
- **Messaging.** `features/messaging/` (FR6, FR7, FR13, D50). `MessagingProvider` (in `main.tsx`, inside `AuthProvider`) opens one websocket-only Socket.io connection per signed-in session and closes it on logout; guests get none. It holds the inbox (`inboxReducer`) and its events; `useUnread()` feeds the nav badge. `/messages/*` is full-bleed: desktop shows the inbox pane (`md:w-[22rem] md:bg-card`) beside a conversation pane on `background`, phones show one pane (the chat covers the tab bar with `max-md:fixed max-md:inset-0`). Routes: `/messages`, `/messages/:id`, `/messages/new`, `/messages/new-group`, `/messages?to=<id>[&note=<id>&noteTitle=...]` (opens the existing direct chat or starts one; a non-friend's first message shows "Request sent"). Bubbles: mine `bg-primary`, theirs `bg-surface`, `rounded-xl` with a squared corner; the per-message actions (Reply, Delete via `ConfirmButton`) open from a "Message actions" button. Unread counts are `bg-primary` pills in the list and `bg-foreground` pills (rail) or `bg-primary` (tab bar) on the nav item.
- **Navigation lists.** Add a screen to `RAIL` (and `TABS` if it belongs in the phone bar) in `components/shell/nav.ts`.
  `RAIL` is Feed, Search, Following, Create, Drafts, Saved, Profile; `TABS` is Home, Search, Create, Drafts, Profile
  (Saved moved to the phone More menu, D55). Messages is in `RAIL` after Following and Inbox replaced Drafts in `TABS`; Drafts stays reachable from your profile. When Explore and Notifications land, they follow the same placement, and Discover replaces Search in `TABS` (wireframe 13). Badges: a `size-5 rounded-full bg-foreground text-background text-caption`
  count at the row's right edge.
- **Feed card.** One per viewport, `snap-start`. Full height on phones; on desktop the card is centred and its slide box takes the note's own aspect, as large as the width and height allow (`viewerVars` in `components/board/geometry.ts`, container units, #185), rail to its right aligned to the bottom. On phones the rail floats over the card instead of taking a column: `NoteCard` mounts `NoteActions` inside the slide area (`absolute right-0.5 bottom-2`, above the footer) and the card and slide padding shrink to `px-2`, so the note gets the width. The rail never covers the dots, which sit centred at the slide's foot. Exactly one `NoteActions` is mounted (`useMediaQuery(DESKTOP)` picks the spot).
  Top row: `VerifiedPill` (or `EditedBadge`) and `AiAssistedBadge` left, "Why this note?" right. Bottom: author, time, title, module chip, hashtags on `bg-surface`.
- **Note page.** On desktop the slide box takes the note's aspect and fits the viewport (`viewerVars`). A 16:9 note spans the page with details and comments below in the same column as the slide card, and from `lg` an open annotation panel pushes it aside; portrait notes keep the right column from `lg`.
- **Page header.** Ordinary pages start with `<h1 className="text-title font-bold">` and, if needed, actions on the
  right (`Button size="sm"`). Back navigation: ghost icon button with `ArrowLeft` and `aria-label="Back"`.
- **Lists and grids** (Saved, Drafts, profile notes): tiles on `bg-card border rounded-xl`, title `text-title-sm
  font-semibold`, meta `text-body-sm text-muted-foreground`, module chip `rounded-sm bg-surface-strong px-2 text-caption`.
- **Profile.** `features/users/Profile.tsx`: avatar, name with `LecturerBadge`, role and programme, `Stat` row (Following, Followers, Likes; the first two open `PeopleDialog` for signed-in users), then Follow (`default`; `secondary` when following; reads Friends when mutual), Message (`outline` link to `/messages?to=id`; guests get the guest sheet) and a More menu holding Block (`BlockDialog`). Notes are a 2 or 3 column grid of equal-height tiles with the first slide in a `SlideBoard`, centred in a 4:3 `bg-surface-strong` frame so portrait and landscape notes share a row. On your own profile a `tablist` (Notes, Saved; arrow keys move between them) sits above the grid; Saved renders `features/feed/SavedNotes` (the same list as `/saved`, paged with `usePaged`). Saved also stays in the More menu. A blocked profile shows only name and Unblock; a blocked-from-the-other-side or missing one shows "This profile is not available". Guests may read it; Follow and Message open the guest sheet.
- **Annotations** (`features/annotations/`, R10). Selecting text inside one slide text element on the note page shows a floating `Button size="sm"` "Annotate" under the selection (it keeps the selection by preventing pointer-down). Highlights use the CSS Custom Highlight API, never wrapping slide text in elements. The panel is a `Sheet`: `side="right"`, `w-[26rem]`, non-modal on desktop (the slide stays usable); `side="bottom"` modal on phones. Items: `UserAvatar`, name, `LecturerBadge`, `timeAgo`, the quote as a `bg-annotation` chip button that flashes its highlight, body, then `ConfirmButton` Delete and a Report text button. An anchor that no longer resolves shows a `bg-surface-strong` "Text changed" chip and no button. The count sits on `NoteActions` (note page only); the owner switch is in its More menu.
- **Empty state.** Centred, `text-title font-bold` line, one `text-body text-muted-foreground` sentence saying what
  to do, and at most one primary button.
- **Loading.** `role="status"` text in `text-body-sm text-muted-foreground`, or a `bg-surface animate-pulse` block the
  shape of the content.
- **Errors.** Inline `role="alert"` in `text-body-sm font-medium text-destructive`; boxed form: `rounded-md
  bg-destructive/10 px-3 py-2`. Say what happened and how to fix it.
- **Writes.** Wrap each write in `useAction`: `const { run, pending, error } = useAction();` then
  `await run(() => api(...))`. It ignores double clicks, clears the last error and returns `undefined` on failure.
  Pass a second argument to map errors or return `null` after setting field errors.
- **Guests (R31).** Anything that needs an account calls `useGuestPrompt()({ action, returnTo })`, which opens the Log
  in / Register sheet; login returns to `returnTo`. Guests can read the Feed (after "Browse as guest") and any public
  note with its comments.
- **Forms.** Labels above inputs, `gap-4` between fields, the submit as `Button size="lg"` full width, the switch link
  ("Already have an account? Log in") centred below in `text-body-sm`.
- **Slides.** `SlideCarousel` (`components/board/`) shows a note's slides with arrow keys, swipe and, over the foot of the slide, a
  TikTok-style row: a bare `<` chevron, dots, a bare `>` chevron (44 px targets, `media` with `media-shadow`; a chevron fades out at the first or last slide). Dots are decorative: the current one is `media` (white) and slightly larger, the others `media-dim`. With more than 7 slides `dotWindow` shows a sliding window of 7 whose outer dots are smaller when more slides lie beyond them. The slide count is announced by an `aria-live` "Slide 3 of 8" (sr-only); one slide shows no controls. It
  fills its parent, so give the parent a height (`h-[min(36rem,64dvh)]`, an aspect ratio, or `min-h-0 flex-1` in a flex column). Each slide is a
  `SlideBoard`, a fixed 1000 x H board scaled to fit; slide colours come from the deck, not the theme.
- **Editor** (`features/editor/`, R21c). Full-window route outside `AppShell`. Desktop: top bar (Drafts, title, save
  status, undo/redo, slide size, Save draft, Publish/Update), a `w-rail-collapsed` panel rail with a `w-80` panel, the
  contextual `ElementBar` (h-12) above the canvas on `bg-editor-canvas`, and the slide strip below. Phone: the same top
  bar, the element bar, canvas, a compact strip, and a 4-button tool tray whose panels open as bottom sheets. State lives
  in the zustand store (`store.ts`); every change goes through `apply` (one undo step) or `preview` + `commitFrom` (a drag
  or a text edit as one step). Selection frame and handles use `--primary`; snap guides use `--editor-guide`. Handles are
  10 px (22 px target) on desktop and 14 px (44 px target) on phones; phones get corner handles only and centre snap.
  Background and shape swatches are deck colours, so they are the one place raw hex values appear in components.
  **Design panel** (R21d, D69), first in the panel rail and the phone tray: theme cards (`aspect-[4/3]` swatch in the theme's
  background with "Aa" in its heading font, the body font's name and an accent dot; `aria-pressed` on the current theme;
  2 columns, 3 in the phone sheet), then layout tiles that render a real `SlideBoard` of each layout in the current theme
  and aspect. Themes, layouts and `applyTheme` are in `shared/src/design.ts`; a theme writes concrete fonts and colours
  into every element, so restyling later never changes a published note. The font select (`FontSelect` in
  `ElementBar.tsx`) lists only the curated fonts, each drawn in its own face.

## 8. Accessibility checklist

- Every icon-only control has `aria-label`; icons inside labelled controls get `aria-hidden="true"`.
- Toggle buttons use `aria-pressed`; the active nav item uses `aria-current="page"`.
- Focus: the global `:focus-visible` outline (2 px `ring`) stays; never remove outlines. Components may add
  `focus-visible:ring-[3px] focus-visible:ring-ring/25`.
- Targets at least 40 px (buttons) and 48 px (rail actions, tab bar).
- A skip link ("Skip to content") jumps to `#main`; each page has one `h1` (sr-only is fine for the feed).
- Check each new screen at 1440 px and 375 px, light and dark.

## 9. Brand palette, logo and Welcome

ADR 0119, widened by ADR 0122. The Fable palette below is the source of the app tokens in section 2, which point at it.
Components use the `brand-*` classes directly only where a colour must not follow the theme: `src/components/Logo.tsx`
(mark and wordmark) and the fixed bands of `src/features/auth/Welcome.tsx`. Every other screen uses sections 2 to 8.

- **Mark:** an open cream book and a sky pencil on a forest tile (`LogoMark` in `Logo.tsx`, 32 px grid, `size-9`). The
  tile is its own ground, so the same mark works in light, dark and on cream, and it reads at 16 px.
  `public/favicon.svg` is the same drawing with hex fills; `public/apple-touch-icon.png` is a 180 px render of it.
  Change all three together.
- **Wordmark:** the mark, then "NotaLah" in `font-display` (Fraunces Variable, semibold, 1.5 rem, tracking -0.02em),
  coloured by the parent's text colour. `compact` drops the word.
- **Type:** Fable sets headlines in Heldane Display, which is paid; we use **Fraunces** (OFL, Fable's own fallback),
  self-hosted from `@fontsource-variable/fraunces` (opsz axis). Body stays Inter.
- **Tokens** (`--color-brand-*` in their own `@theme static` block in `index.css`, the same in both themes):

| Class suffix | Value | Use |
|---|---|---|
| `brand-paper` | #f7f4ee | Light `background`, dark `foreground`; text on forest, plum and char; the logo's book |
| `brand-ink` | #161015 | Light `foreground`; text on sky and on the drawn slide |
| `brand-graphite` | #3f383d | Light `media-backdrop` (light `muted-foreground` is a lighter #5e5650 for hierarchy) |
| `brand-plum` | #292229 | The Register pill on the sky card, the logo's pencil tip |
| `brand-forest` | #064c37 | Light `primary` and `ring`; logo tile, full-bleed band |
| `brand-sky` | #43a1d7 | Pencil, closing card (48 px radius) |
| `brand-char` | #070607 | Footer |
| `brand-fog` | #ededed | Footer text, slide-preview fills |

- **Shapes:** pill buttons fully rounded (Fable's 60 px), large cards `rounded-[3rem]` (48 px), cards `rounded-xl`
  (12 px), chips `rounded-md`.
- **Contrast:** ink, graphite on paper and fog; paper on forest, plum and char; fog on char; ink on sky all pass 4.5:1; sky on
  forest is the pencil (3:1). UI-TC10 checks them.
- **Welcome and the theme:** its ground, text and header pills use the app tokens (`background`, `foreground`,
  `muted-foreground`; solid pills `bg-foreground text-background`), so it is cream in light and forest in dark. The
  forest band, the sky card with its plum Register pill, the char footer and the drawn slide stay fixed brand colours.
  The phone preview and the Login and Register dialogs follow the theme.
