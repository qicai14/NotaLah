import { expect, type Locator, type Page, test } from '@playwright/test';
import { checkAxe } from '../helpers/axe';
import { login } from '../helpers/login';
import { shoot } from '../helpers/screenshot';

const VIEWPORT = { width: 1440, height: 900 };

// No #uat tag, and the file sorts after the search spec, so its counts are unaffected.
async function publish(page: Page, aspect: '16:9' | '4:5') {
  const modules = await (await page.request.get('/api/modules')).json();
  const text = {
    id: 'text-001',
    type: 'text',
    x: 80,
    y: 80,
    w: 600,
    h: 120,
    rotation: 0,
    opacity: 1,
    locked: false,
    html: `<p>Viewer ${aspect}</p>`,
    font: 'source-sans-3',
    size: 48,
    weight: 700,
    color: '#111111',
    align: 'left',
    lineHeight: 1.25,
    letterSpacing: 0,
    padding: 0,
  };
  const res = await page.request.post('/api/notes', {
    headers: { 'X-Requested-With': 'notalah' },
    data: {
      title: `Viewer ${aspect} ${Date.now()}`,
      aspect,
      slides: [{ background: { kind: 'color', color: '#dbeafe' }, elements: [text], notes: '' }],
      moduleId: modules.modules[0].id,
      hashtags: ['viewer'],
      status: 'published',
      visibility: 'public',
    },
  });
  expect(res.status(), await res.text()).toBe(201);
  return (await res.json()).note.id as number;
}

/** Steps through the feed until the card with this text has loaded: with a full seed a new note can rank past the first page. */
async function reachCard(page: Page, text: string) {
  const card = page.getByRole('article').filter({ hasText: text }).first();
  for (let i = 0; i < 60 && !(await card.isVisible().catch(() => false)); i++) {
    await page.getByRole('button', { name: 'Next note' }).click();
    await page.waitForTimeout(150);
  }
  await expect(card).toBeVisible();
  return card;
}

async function slideBox(scope: Page | Locator) {
  const slide = scope.locator('[aria-roledescription="slide"]').first();
  await expect(slide).toBeVisible();
  const box = await slide.boundingBox();
  if (!box) throw new Error('slide has no box');
  return box;
}

test('E2E-TC9: at 1440x900 a landscape note fills the note page and a portrait note is centred', async ({ page }) => {
  // Stepping the 72-note seed feed to each new note takes about 15 s per note on CI, past the 30 s default.
  test.slow();
  await page.setViewportSize(VIEWPORT);
  await login(page, 'student1');

  const wide = await publish(page, '16:9');
  await page.goto(`/notes/${wide}`);
  const land = await slideBox(page);
  console.log('E2E-TC9 16:9 note page', JSON.stringify(land));
  expect(land.width).toBeGreaterThanOrEqual(900);
  expect(land.width / land.height).toBeCloseTo(16 / 9, 1);
  expect(land.y + land.height).toBeLessThanOrEqual(VIEWPORT.height);
  expect(land.x + land.width).toBeLessThanOrEqual(VIEWPORT.width);
  await shoot(page, 'D1', 'note-16x9');
  await checkAxe(page, 'D1-note-16x9');

  // The newest note ranks near the top but not necessarily first, so the card is found by its title link.
  await page.goto('/');
  const card = page.getByRole('article').first();
  await expect(card).toBeVisible();
  const feed = await slideBox(page);
  console.log('E2E-TC9 first feed card', JSON.stringify(feed));
  expect(feed.y + feed.height).toBeLessThanOrEqual(VIEWPORT.height);
  expect(feed.x + feed.width).toBeLessThanOrEqual(VIEWPORT.width);
  await shoot(page, 'D1', 'feed');
  await checkAxe(page, 'D1-feed');

  const mine = await reachCard(page, 'Viewer 16:9');
  await mine.scrollIntoViewIfNeeded();
  const wideCard = await mine.locator('[aria-roledescription="slide"]').first().boundingBox();
  console.log('E2E-TC9 16:9 feed card', JSON.stringify(wideCard));
  expect(wideCard?.width).toBeGreaterThanOrEqual(850);
  await mine.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await expect(async () => {
    const box = await slideBox(mine);
    expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
    expect(box.y + box.height).toBeLessThanOrEqual(VIEWPORT.height);
  }).toPass();

  const tall = await publish(page, '4:5');
  await page.goto(`/notes/${tall}`);
  const port = await slideBox(page);
  console.log('E2E-TC9 4:5 note page', JSON.stringify(port));
  expect(port.width / port.height).toBeCloseTo(4 / 5, 1);
  expect(port.height).toBeGreaterThanOrEqual(600);
  expect(port.y + port.height).toBeLessThanOrEqual(VIEWPORT.height);
  // Centred: the block holding the header and slide card has equal margins inside the main column.
  const margins = await page
    .locator('[aria-roledescription="slide"]')
    .first()
    .evaluate((el) => {
      const block = el.closest('[aria-roledescription="carousel"]')!.parentElement!.parentElement!.parentElement!
        .parentElement!;
      const inner = block.getBoundingClientRect();
      const column = block.parentElement!.getBoundingClientRect();
      return { left: inner.left - column.left, right: column.right - inner.right };
    });
  expect(margins.left).toBeGreaterThan(20);
  expect(Math.abs(margins.left - margins.right)).toBeLessThanOrEqual(2);

  await page.goto('/');
  const tallCard = await reachCard(page, 'Viewer 4:5');
  await tallCard.evaluate((el) => el.scrollIntoView({ block: 'start' }));
  await expect(async () => {
    const box = await slideBox(tallCard);
    expect(box.width / box.height).toBeCloseTo(4 / 5, 1);
    expect(box.y + box.height).toBeLessThanOrEqual(VIEWPORT.height);
  }).toPass();

  // Phones keep the fixed-height slide box, not the note's aspect.
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`/notes/${wide}`);
  const phone = (await page.locator('[aria-roledescription="carousel"]').first().boundingBox())!;
  expect(phone.width).toBeLessThanOrEqual(375);
  expect(phone.height).toBeCloseTo(812 * 0.64, -1);
  await page.goto('/');
  const carousel = page.getByRole('article').first().locator('[aria-roledescription="carousel"]');
  await expect(carousel).toBeVisible();
  const phoneCard = (await carousel.boundingBox())!;
  expect(phoneCard.height).toBeGreaterThan(phoneCard.width);
});
