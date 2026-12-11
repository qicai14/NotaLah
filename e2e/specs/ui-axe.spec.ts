import AxeBuilder from '@axe-core/playwright';
import { type Browser, expect, type Page, test } from '@playwright/test';
import { ACCOUNTS, passwordFor } from '../helpers/accounts';

// UI-TC2 and UI-TC4 to UI-TC9: axe on the main screens at 1440 and 375 px, light and dark. One scan per screen and
// combination in beforeAll; each test then reads the rules it owns. No #uat tag, so the UAT counts are unaffected.
type Violation = { id: string; impact?: string | null; nodes: { html: string }[] };
const SIZES = [
  { width: 1440, height: 900 },
  { width: 375, height: 812 },
] as const;
const SCHEMES = ['light', 'dark'] as const;
const SCREENS = ['feed', 'note', 'editor', 'inbox', 'login', 'welcome'] as const;
type Screen = (typeof SCREENS)[number];

const scans = new Map<string, Violation[]>();
const combos = SIZES.flatMap((size) => SCHEMES.map((scheme) => ({ size, scheme, key: `${size.width}-${scheme}` })));
let noteId = 0;
const pillScans: { key: string; visible: boolean; contrast: Violation[] }[] = [];

async function signedIn(browser: Browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('/login');
  await page.getByLabel('Email').fill(ACCOUNTS.student1);
  await page.getByLabel('Password', { exact: true }).fill(passwordFor('student1'));
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).not.toHaveURL(/\/(login|welcome)/);
  return { context, page };
}

/** A published note with a valid Super Like, from the seeded feed. */
async function verifiedNote(page: Page): Promise<number> {
  for (let n: number | null = 1; n !== null;) {
    const body = (await (await page.request.get(`/api/feed?page=${n}`)).json()) as {
      items: { id: number; verified: boolean }[];
      nextPage: number | null;
    };
    const hit = body.items.find((i) => i.verified);
    if (hit) return hit.id;
    n = body.nextPage;
  }
  throw new Error('no verified note in the seed');
}

const path = (s: Screen) =>
  ({
    feed: '/',
    note: `/notes/${noteId}`,
    editor: '/notes/new',
    inbox: '/messages',
    login: '/login',
    welcome: '/welcome',
  })[s];

async function scan(page: Page, screen: Screen): Promise<Violation[]> {
  await page.goto(path(screen));
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500); // let the theme class and late fonts settle
  return (await new AxeBuilder({ page }).analyze()).violations;
}

test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ browser }) => {
  test.setTimeout(600_000);
  const user = await signedIn(browser);
  noteId = await verifiedNote(user.page);
  const guestContext = await browser.newContext();
  const guest = await guestContext.newPage();
  for (const { size, scheme, key } of combos) {
    for (const page of [user.page, guest]) {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme: scheme });
    }
    for (const screen of SCREENS) {
      const page = screen === 'login' || screen === 'welcome' ? guest : user.page;
      scans.set(`${screen}@${key}`, await scan(page, screen));
      if (screen === 'note') {
        const pill = page.getByText('Verified', { exact: true }).first();
        const visible = await pill.isVisible();
        const contrast = visible
          ? (await new AxeBuilder({ page }).include('.font-dot').withRules(['color-contrast']).analyze()).violations
          : [];
        pillScans.push({ key, visible, contrast });
      }
    }
  }
  await user.context.close();
  await guestContext.close();
});

const found = (screens: Screen[], rule?: string) =>
  screens.flatMap((s) =>
    combos.flatMap(({ key }) =>
      (scans.get(`${s}@${key}`) ?? [])
        .filter((v) => !rule || v.id === rule)
        .map((v) => `${s}@${key} ${v.id} (${v.impact}): ${v.nodes[0]?.html.slice(0, 120)}`),
    ),
  );

test('UI-TC2: no color-contrast violation on Feed, note, editor, Inbox, Login and Welcome', () => {
  expect(scans.size).toBe(SCREENS.length * combos.length);
  expect(found([...SCREENS], 'color-contrast')).toEqual([]);
});

test('UI-TC4: comment box has no unsupported ARIA', () => {
  expect(found(['note'], 'aria-allowed-attr')).toEqual([]);
});

test('UI-TC5: note page side column is not a nested landmark', () => {
  expect(found(['note'], 'landmark-complementary-is-top-level')).toEqual([]);
});

test('UI-TC6: editor has one main landmark', async ({ browser }) => {
  expect(found(['editor'], 'landmark-one-main')).toEqual([]);
  const { context, page } = await signedIn(browser);
  await page.goto('/notes/new');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('main')).toHaveCount(1);
  await context.close();
});

test('UI-TC7: editor content sits inside landmarks', () => {
  expect(found(['editor'], 'region')).toEqual([]);
});

test('UI-TC8: Verified pill is visible and meets contrast in all four combinations', () => {
  expect(pillScans.map((p) => `${p.key} ${p.visible}`)).toEqual(combos.map((c) => `${c.key} true`));
  expect(pillScans.flatMap((p) => p.contrast.map((v) => `${p.key} ${v.id}`))).toEqual([]);
});

test('UI-TC9: note page and editor have zero axe violations', () => {
  expect(found(['note', 'editor'])).toEqual([]);
});
