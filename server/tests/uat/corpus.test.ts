import { deckSchema } from '@notalah/shared';
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { pool } from '../../src/lib/pool';
import { corpus, SHOWCASE } from '../../src/scripts/uat/corpus';
import { toDeck } from '../../src/scripts/uat/data';
import { FACULTY_AUTHORS } from '../../src/scripts/uat/faculty';
import { guardedDatabase, pairMetrics, runReplay, summarise, type PairRow } from '../../src/scripts/uat/replay';
import { seedHeldOut, seedUat } from '../../src/scripts/uat/seed';
import { truncateAll } from '../helpers';

const clean = async () => {
  await truncateAll();
  await pool.query(`DELETE FROM "MODULE_T" WHERE mod_code LIKE 'UAT%'`);
};

describe('UAT corpus (#197)', () => {
  const dev = corpus('dev');
  const held = corpus('heldout');
  const emails = (c: typeof dev) => [...c.authors, ...c.peers].map((a) => a.email);

  it('OPS-TC32: the corpus is deterministic, in size, balanced, spread over six weeks and valid', () => {
    expect(corpus('dev')).toEqual(dev);
    expect(corpus('heldout')).toEqual(held);
    expect(dev.notes.length).toBeGreaterThanOrEqual(55);
    expect(dev.notes.length).toBeLessThanOrEqual(60);
    expect(held.notes.length).toBeGreaterThanOrEqual(55);
    expect(held.notes.length).toBeLessThanOrEqual(65);

    for (const c of [dev, held]) {
      for (const code of new Set(c.notes.map((n) => n.module))) {
        const share = c.notes.filter((n) => n.module === code).length / c.notes.length;
        expect(share).toBeGreaterThanOrEqual(0.25);
        expect(share).toBeLessThanOrEqual(0.4);
      }
      expect(new Set(c.notes.map((n) => n.module)).size).toBe(3);
      expect(new Set(c.notes.map((n) => `${n.author}|${n.title}`)).size).toBe(c.notes.length);
      for (const n of c.notes) {
        expect(n.ageHours).toBeGreaterThan(0);
        expect(n.ageHours).toBeLessThanOrEqual(42 * 24);
        expect(n.tags.length).toBeGreaterThanOrEqual(1);
        expect(deckSchema.safeParse(toDeck(n)).success, n.title).toBe(true);
      }
      const lecturer = c.authors[0].email;
      expect(c.notes.some((n) => n.author === lecturer)).toBe(true);
      expect(c.notes.some((n) => n.author !== lecturer)).toBe(true);
      expect(c.engagement.some((e) => e.superLike)).toBe(true);
      expect(c.peers.length).toBeGreaterThanOrEqual(10);
    }
    // Engagement never predates its note, and the showcase notes get some too.
    const age = new Map([...SHOWCASE, ...dev.notes].map((n) => [n.title, n.ageHours]));
    for (const e of dev.engagement) {
      for (const x of [...e.likes, ...e.comments]) expect(x.agoMin).toBeLessThanOrEqual(age.get(e.title)! * 60);
    }
    expect(dev.engagement.some((e) => SHOWCASE.some((n) => n.title === e.title))).toBe(true);
  });

  it('OPS-TC33: dev and held-out share no title, author or peer', () => {
    const titles = new Set([...SHOWCASE, ...dev.notes].map((n) => n.title));
    expect(held.notes.filter((n) => titles.has(n.title))).toEqual([]);
    const devPeople = new Set(emails(dev));
    expect(emails(held).filter((e) => devPeople.has(e))).toEqual([]);
    expect(held.authors[0]).toMatchObject({ role: 'lecturer', staffId: expect.any(String) });
    expect(held.authors.slice(1).every((a) => a.role === 'student')).toBe(true);
    // Peers never author a note.
    const peers = new Set([...dev.peers, ...held.peers].map((p) => p.email));
    expect([...dev.notes, ...held.notes].filter((n) => peers.has(n.author))).toEqual([]);
  });

  it('OPS-TC34: the replay metrics on a hand-made list', () => {
    const list = ['a', 'b', 'a', 'b', 'b', 'b', 'a'].map((module, i) => ({ id: i + 1, module }));
    // Dropping 1 and 2 leaves ids 3-7 as a b b b a: two in the first five, the first at rank 1.
    expect(pairMetrics(list, [1, 2], 'a')).toEqual({ a: 2, rr: 1 });
    // Dropping 1 and 3 leaves ids 2,4,5,6,7 as b b b b a: one in the first five, the first at rank 5.
    expect(pairMetrics(list, [1, 3], 'a')).toEqual({ a: 1, rr: 1 / 5 });
    expect(pairMetrics(list, [], 'c')).toEqual({ a: 0, rr: 0 });

    const row = (module: string, ra: number, na: number, rr: number, nr: number): PairRow => ({
      module,
      titles: ['x', 'y'],
      ranked: { a: ra, rr },
      newest: { a: na, rr: nr },
    });
    const out = summarise([row('m1', 2, 1, 1, 0.5), row('m1', 1, 1, 0.5, 0.5), row('m2', 0, 3, 0, 1)]);
    expect(out.map((o) => o.module)).toEqual(['m1', 'm2', 'all']);
    expect(out[0].stats).toEqual({
      n: 2,
      rankedA: 1.5,
      newestA: 1,
      rankedMrr: 0.75,
      newestMrr: 0.5,
      higher: 1,
      equal: 1,
      lower: 0,
    });
    expect(out[2].stats).toMatchObject({ n: 3, higher: 1, equal: 1, lower: 1 });
    expect(out[2].stats.rankedA).toBeCloseTo(1);
  });

  it('OPS-TC35: the replay refuses a database that is not a test database', async () => {
    const named = (name: string) => ({ query: async () => ({ rows: [{ name }] }) }) as never;
    await expect(guardedDatabase(named('notalah'))).rejects.toThrow(/Refusing to reset/);
    await expect(guardedDatabase(named('notalah_test_197'))).resolves.toBe('notalah_test_197');
  });
});

describe('held-out seed (#197)', () => {
  beforeEach(clean);
  afterEach(clean);
  afterAll(() => pool.end());

  it('OPS-TC36: the held-out seed adds only its own accounts and notes, and a second run adds nothing', async () => {
    const held = corpus('heldout');
    const first = await seedHeldOut(pool);
    expect(first.inserted).toMatchObject({
      users: held.authors.length + held.peers.length,
      notes: held.notes.length,
      reports: 0,
    });
    expect(first.inserted.engagement).toBeGreaterThan(0);
    const { rows } = await pool.query(`SELECT usr_email FROM "USER_T" WHERE usr_email NOT LIKE 'heldout-%'`);
    expect(rows).toEqual([]);
    const { rows: verified } = await pool.query(`SELECT COUNT(*)::INT AS n FROM "VERIFICATION_T"`);
    expect(verified[0].n).toBe(held.engagement.filter((e) => e.superLike).length);

    const second = await seedHeldOut(pool);
    expect(second.inserted).toEqual({ users: 0, modules: 0, notes: 0, slides: 0, reports: 0, engagement: 0 });

    // The dev seed then adds its own on top.
    const dev = await seedUat(pool);
    expect(dev.inserted.users).toBe(
      1 + corpus('dev').authors.length + corpus('dev').peers.length + FACULTY_AUTHORS.length,
    );
  }, 60_000);

  it('OPS-TC37: a capped replay seeds the partition, scores each pair in range and removes its viewers', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    try {
      const rows = await runReplay(pool, { partition: 'dev', summary: false, explain: true, pairsPerModule: 2 });
      expect(rows.map((r) => r.module)).toEqual(['UAT102-3-2', 'UAT102-3-2', 'UAT103-3-2', 'UAT103-3-2']);
      for (const r of rows) {
        for (const m of [r.ranked, r.newest]) {
          expect(m.a).toBeGreaterThanOrEqual(0);
          expect(m.a).toBeLessThanOrEqual(5);
          expect(m.rr).toBeGreaterThanOrEqual(0);
          expect(m.rr).toBeLessThanOrEqual(1);
        }
      }
      expect(log.mock.calls.some(([line]) => String(line).startsWith('all '))).toBe(true);
      const { rows: left } = await pool.query(
        `SELECT COUNT(*)::INT AS n FROM "USER_T" WHERE usr_email LIKE 'replay-%'`,
      );
      expect(left[0].n).toBe(0);
    } finally {
      log.mockRestore();
    }
  }, 60_000);
});
