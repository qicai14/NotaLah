import { expect, type Page, test } from '@playwright/test';
import { checkAxe } from '../helpers/axe';
import { MODULE_CODE, SEED_HASHTAG } from '../helpers/accounts';
import { corpus, SHOWCASE } from '../../server/src/scripts/uat/corpus';
import { login } from '../helpers/login';
import { shoot } from '../helpers/screenshot';
import { timed } from '../helpers/timing';

test('E2E-TC3 S3: like, comment on and save a note from the feed', async ({ page }) => {
  await login(page, 'student2');
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Next note' })).toBeVisible();
  await shoot(page, 'S3', 'feed');
  await checkAxe(page, 'S3-feed');

  await timed('S3', async () => {
    // The seed's authors like one another's notes, so take the first card this account has not liked yet.
    const unliked = page
      .getByRole('article')
      .filter({ has: page.getByRole('button', { name: /^like/i, pressed: false }) })
      .first();
    // Pin the card by its title id: once liked, the filter above would move on to the next card.
    const card = page.locator(`article[aria-labelledby="${await unliked.getAttribute('aria-labelledby')}"]`);
    const like = card.getByRole('button', { name: /^like/i });
    const save = card.getByRole('button', { name: /^save/i });
    await like.click();
    await expect(like).toHaveAttribute('aria-pressed', 'true');
    await save.click();
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    await page
      .getByRole('button', { name: /comment/i })
      .first()
      .click();
    await page.getByRole('textbox', { name: /comment/i }).fill('Useful summary, thanks');
    await page.getByRole('button', { name: /^(post|send)/i }).click();
    await expect(page.getByText('Useful summary, thanks')).toBeVisible();
  });
  await checkAxe(page, 'S3-feed-saved'); // the Saved state's name must contain its caption (#164)
});

/**
 * Types a query and waits up to 15 s for the search request it causes, so a slow answer does not run into the 5 s limit
 * of the result check that follows (#176). A non-200 search fails here by name. TC4 does not guard latency (NFR1 is
 * measured elsewhere).
 */
async function search(page: Page, q: string) {
  const answered = page.waitForResponse(
    (r) => {
      const url = new URL(r.url());
      return url.pathname === '/api/search' && url.searchParams.get('q') === q;
    },
    { timeout: 15_000 },
  );
  await page.getByRole('searchbox').fill(q);
  const res = await answered;
  expect(res.status(), `search for ${q}`).toBe(200);
  return (await res.json()) as { items: { module: { code: string } | null }[] };
}

test('E2E-TC4 S4: find notes by module code and by hashtag', async ({ page }) => {
  await login(page, 'student2');
  await page.goto('/search');

  await timed('S4-module', async () => {
    const found = await search(page, MODULE_CODE);
    // Every match is in the module, not just any note.
    expect(found.items.map((n) => n.module?.code).filter((c) => c !== MODULE_CODE)).toEqual([]);
    // The seed has more UAT101 notes than one search page holds (20), so the page shows between a full page and all of them.
    const seeded = [...SHOWCASE, ...corpus('dev').notes].filter((n) => n.module === MODULE_CODE && !n.hidden).length;
    await expect(page.getByRole('status').filter({ hasText: /\d+ results shown/ })).toBeVisible();
    await expect
      .poll(async () => Number((await page.getByRole('status').textContent())?.match(/(\d+) results shown/)?.[1]))
      .toBeGreaterThanOrEqual(Math.min(20, seeded));
    expect(
      Number((await page.getByRole('status').textContent())?.match(/(\d+) results shown/)?.[1]),
    ).toBeLessThanOrEqual(seeded);
  });
  await shoot(page, 'S4', 'search-module');
  await checkAxe(page, 'S4-search-module');

  await timed('S4-hashtag', async () => {
    await search(page, `#${SEED_HASHTAG}`);
    await expect(page.getByRole('status').filter({ hasText: '14 results shown' })).toBeVisible();
  });
  await shoot(page, 'S4', 'search-hashtag');
  await checkAxe(page, 'S4-search-hashtag');
});
