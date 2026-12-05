import { deckSchema } from '@notalah/shared';
import { readFileSync } from 'node:fs';
import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';
import { app } from '../../src/app';
import { assetRefs } from '../../src/features/notes/assetRefs';
import { pool } from '../../src/lib/pool';
import { corpus, SHOWCASE } from '../../src/scripts/uat/corpus';
import { NOTES, USERS, toDeck, uatPassword } from '../../src/scripts/uat/data';
import { FACULTY_AUTHORS, FACULTY_NOTES, facultyEngagement } from '../../src/scripts/uat/faculty';
import { seedDevPartition, seedUat } from '../../src/scripts/uat/seed';
import { CSRF, insertUser, truncateAll } from '../helpers';

// truncateAll keeps MODULE_T, so the UAT modules are removed here (after the notes that use them) to leave the shared test DB as found.
const clean = async () => {
  await truncateAll();
  await pool.query(`DELETE FROM "MODULE_T" WHERE mod_code LIKE 'UAT%'`);
};
beforeEach(clean);
afterEach(clean);
afterAll(() => pool.end());

const counts = async () => {
  const { rows } = await pool.query<Record<string, string>>(
    `SELECT (SELECT COUNT(*) FROM "USER_T") AS users, (SELECT COUNT(*) FROM "POST_T") AS posts,
            (SELECT COUNT(*) FROM "SLIDE_T") AS slides, (SELECT COUNT(*) FROM "HASHTAG_T") AS tags, (SELECT COUNT(*) FROM "REPORT_T") AS reports,
            (SELECT COUNT(*) FROM "ASSET_T") AS assets, (SELECT COUNT(*) FROM "POST_ASSET_T") AS links`,
  );
  return rows[0];
};

const dev = corpus('dev');
/** Every note the UAT seed stores: the showcase notes, the generated dev corpus and the other faculties' notes. */
const ALL = [...SHOWCASE, ...dev.notes, ...FACULTY_NOTES];
const NEW_USERS = 1 + dev.authors.length + dev.peers.length + FACULTY_AUTHORS.length;

// The seed now stores 80 notes with their engagement, so a test that seeds twice needs more than the default 5 s.
describe('UAT seed', { timeout: 60_000 }, () => {
  it('OPS-TC21: running the UAT seed twice adds nothing the second time and keeps unrelated rows', async () => {
    const otherUser = await insertUser({ email: 'other@mail.apu.edu.my' });
    const { rows } = await pool.query<{ pst_id: number }>(
      `INSERT INTO "POST_T" (pst_usr_id, pst_mod_id, pst_title, pst_status, pst_visibility, pst_published_at)
       VALUES ($1, (SELECT mod_id FROM "MODULE_T" WHERE mod_code = 'CT076-3-2'), 'Unrelated note', 'published', 'public', NOW()) RETURNING pst_id`,
      [otherUser],
    );

    const first = await seedUat(pool);
    expect(first.inserted).toMatchObject({ users: NEW_USERS, notes: ALL.length, reports: 3 });
    expect(first.inserted.modules).toBe(3);
    expect(first.inserted.engagement).toBeGreaterThan(0);
    const afterFirst = await counts();
    expect(afterFirst.users).toBe(String(NEW_USERS + 1));
    expect(afterFirst.posts).toBe(String(ALL.length + 1));

    const second = await seedUat(pool);
    expect(second.inserted).toEqual({ users: 0, modules: 0, notes: 0, slides: 0, reports: 0, engagement: 0 });
    expect(second.skipped).toMatchObject({ users: NEW_USERS, modules: 3, notes: ALL.length, reports: 3 });
    expect(await counts()).toEqual(afterFirst);

    const { rows: kept } = await pool.query(
      `SELECT (SELECT COUNT(*) FROM "USER_T" WHERE usr_id = $1) AS u, (SELECT COUNT(*) FROM "POST_T" WHERE pst_id = $2) AS p`,
      [otherUser, rows[0].pst_id],
    );
    expect(kept[0]).toEqual({ u: '1', p: '1' });
  });

  it('OPS-TC22: the UAT seed never wipes data or resets an existing password', async () => {
    for (const f of ['seed.ts', 'data.ts', 'notes.ts', 'slides.ts', 'corpus.ts', 'covers.ts', 'faculty.ts']) {
      const src = readFileSync(new URL(`../../src/scripts/uat/${f}`, import.meta.url), 'utf8');
      expect(src, f).not.toMatch(/TRUNCATE|DELETE|DROP\s/i);
      expect(src, f).not.toMatch(/UPDATE\s+"(USER_T|MODULE_T)"|SET\s+usr_password_hash/i);
    }

    await seedUat(pool);
    const email = 'daniel@gmail.com';
    const changed = '$2b$04$' + 'x'.repeat(53);
    await pool.query(`UPDATE "USER_T" SET usr_password_hash = $1 WHERE usr_email = $2`, [changed, email]);
    await seedUat(pool);
    const { rows } = await pool.query(`SELECT usr_password_hash FROM "USER_T" WHERE usr_email = $1`, [email]);
    expect(rows[0].usr_password_hash).toBe(changed);
  });

  it('OPS-TC23: every seeded deck passes deckSchema and the lecturer is an approved lecturer', async () => {
    expect(NOTES.length).toBeGreaterThanOrEqual(12);
    expect(NOTES.length).toBeLessThanOrEqual(16);
    for (const n of NOTES) expect(deckSchema.safeParse(toDeck(n)).success, n.title).toBe(true);
    // The newest published notes mix modules, so a newest-first list is not one topic (ADR 0115).
    const newest = NOTES.filter((n) => !n.hidden).slice(-5);
    expect(new Set(newest.map((n) => n.module)).size).toBe(3);
    // Still true once the generated notes are in: the five newest of the whole seed mix all three modules.
    const youngest = ALL.filter((n) => !n.hidden)
      .sort((a, b) => a.ageHours - b.ageHours)
      .slice(0, 5);
    expect(new Set(youngest.map((n) => n.module)).size).toBe(3);

    await seedUat(pool);
    const { rows } = await pool.query(
      `SELECT usr_role, usr_lecturer_status FROM "USER_T" WHERE usr_email = 'aisha@gmail.com'`,
    );
    expect(rows[0]).toEqual({ usr_role: 'lecturer', usr_lecturer_status: 'approved' });
    const { rows: stored } = await pool.query<{ sld_doc: unknown }>(`SELECT sld_doc FROM "SLIDE_T"`);
    expect(stored.length).toBeGreaterThan(NOTES.length);
  });

  it('OPS-TC31: most seeded notes are landscape and every seeded image is a stored upload of its note', async () => {
    const decks = NOTES.map((n) => toDeck(n));
    expect(decks.filter((d) => d.aspect === '16:9').length).toBeGreaterThan(NOTES.length / 2);
    expect(decks.some((d) => d.aspect === '4:5')).toBe(true);
    const slides = decks.flatMap((d) => d.slides);
    const types = new Set(slides.flatMap((s) => s.elements.map((e) => e.type)));
    expect([...types].sort()).toEqual(['code', 'image', 'line', 'shape', 'table', 'text']);
    expect([...new Set(slides.map((s) => s.background.kind))].sort()).toEqual(['color', 'gradient', 'image']);

    // No two notes look alike: each has its own opening background and pictures no other note uses.
    expect(new Set(decks.map((d) => JSON.stringify(d.slides[0].background))).size).toBe(NOTES.length);
    const pictures = NOTES.map((n) => {
      const names = new Set<string>();
      toDeck(n, (name) => (names.add(name), 1));
      return [...names];
    });
    expect(pictures.every((names) => names.length > 0)).toBe(true);
    expect(new Set(pictures.flat()).size).toBe(pictures.flat().length);

    await seedUat(pool);
    const { rows: notes } = await pool.query<{ title: string; aspect: string }>(
      `SELECT pst_title AS title, pst_aspect AS aspect FROM "POST_T"`,
    );
    for (const row of notes) expect(row.aspect, row.title).toBe(ALL.find((n) => n.title === row.title)!.aspect);

    const { rows: stored } = await pool.query<{
      id: number;
      slides: Parameters<typeof assetRefs>[0];
      links: number[];
      email: string;
    }>(
      `SELECT p.pst_id AS id, (SELECT usr_email FROM "USER_T" WHERE usr_id = p.pst_usr_id) AS email,
              (SELECT jsonb_agg(s.sld_doc) FROM "SLIDE_T" s WHERE s.sld_pst_id = p.pst_id) AS slides,
              ARRAY(SELECT pas_ast_id FROM "POST_ASSET_T" WHERE pas_pst_id = p.pst_id ORDER BY 1) AS links
       FROM "POST_T" p`,
    );
    for (const note of stored) {
      expect([...new Set(assetRefs(note.slides).map((r) => r.id))].sort((a, b) => a - b)).toEqual(note.links);
    }
    // "Starvation" is only in a table cell.
    const { rows: found } = await pool.query<{ title: string }>(
      `SELECT pst_title AS title FROM "POST_T" WHERE pst_search_doc @@ websearch_to_tsquery('english', 'starvation')`,
    );
    expect(found).toEqual([{ title: 'Process scheduling algorithms' }]);

    // Each note's author reads its pictures through the asset route (a hidden note is theirs alone).
    const cookies = new Map<string, string>();
    for (const note of stored.filter((n) => n.links.length > 0)) {
      if (!cookies.has(note.email)) {
        const author = USERS.find((u) => u.email === note.email)!;
        const login = await request(app)
          .post('/api/auth/login')
          .set(CSRF)
          .send({ email: author.email, password: uatPassword(author.role) });
        cookies.set(note.email, ([] as string[]).concat(login.headers['set-cookie'] ?? []).join('; '));
      }
      for (const id of note.links) {
        const file = await request(app).get(`/api/assets/${id}/file`).set('Cookie', cookies.get(note.email)!);
        expect(file.status, `asset ${id}`).toBe(200);
        expect(file.headers['content-type']).toBe('image/webp');
      }
    }
  });

  it('OPS-TC38: the seeded feed is nine in ten landscape, every note opens differently and covers many faculties', async () => {
    const published = ALL.filter((n) => !n.hidden);
    const landscape = published.filter((n) => n.aspect === '16:9').length / published.length;
    expect(landscape).toBeGreaterThanOrEqual(0.87);
    expect(landscape).toBeLessThanOrEqual(0.93);
    const openings = ALL.map((n) => toDeck(n).slides[0]);
    expect(new Set(openings.map((s) => JSON.stringify(s))).size).toBe(ALL.length);
    // Generated and faculty notes: no shared background either, and plenty of drawn diagrams.
    const generated = [...dev.notes, ...FACULTY_NOTES].map((n) => toDeck(n).slides[0]);
    expect(new Set(generated.map((s) => JSON.stringify(s.background))).size).toBe(generated.length);
    expect(generated.filter((s) => s.elements.some((e) => e.type === 'line')).length).toBeGreaterThan(20);

    await seedUat(pool);
    const { rows } = await pool.query<{ programme: string; n: number }>(
      `SELECT m.mod_programme AS programme, COUNT(*)::INT AS n FROM "POST_T" p JOIN "MODULE_T" m ON m.mod_id = p.pst_mod_id
       GROUP BY 1`,
    );
    expect(rows.length).toBeGreaterThanOrEqual(8);
    const { rows: catalogue } = await pool.query<{ n: number }>(
      `SELECT COUNT(*)::INT AS n FROM "MODULE_T" WHERE mod_code NOT LIKE 'UAT%' AND mod_code NOT LIKE 'TST%'`,
    );
    expect(catalogue[0].n).toBeGreaterThanOrEqual(20);

    // Likes on the faculty notes are spread over each note's life, not all at seed time.
    expect(facultyEngagement(dev.peers).every((e) => e.likes.every((l) => l.agoMin > 0))).toBe(true);

    // The replay's partition leaves the other faculties out, so ADR 0117's figures still describe it.
    await clean();
    const partition = await seedDevPartition(pool);
    expect(partition.inserted.notes).toBe(ALL.length - FACULTY_NOTES.length);
  });

  it('OPS-TC26: the default UAT password is refused in production', () => {
    const saved = { node: process.env.NODE_ENV, pw: process.env.UAT_PASSWORD };
    try {
      delete process.env.UAT_PASSWORD;
      process.env.NODE_ENV = 'production';
      expect(() => uatPassword('admin')).toThrow(/UAT_PASSWORD is required in production/);
      process.env.UAT_PASSWORD = 'Another#Pass1';
      expect(uatPassword('student')).toBe('Another#Pass1');
      process.env.NODE_ENV = 'test';
      delete process.env.UAT_PASSWORD;
      expect(uatPassword('admin')).toBe('admin123');
      expect(uatPassword('lecturer')).toBe('lecturer123');
      expect(uatPassword('student')).toBe('student123');
    } finally {
      process.env.NODE_ENV = saved.node;
      if (saved.pw === undefined) delete process.env.UAT_PASSWORD;
      else process.env.UAT_PASSWORD = saved.pw;
    }
  });

  it('OPS-TC24: each seeded role can log in and the lecturer and a student see their UAT notes', async () => {
    await seedUat(pool);
    const login = (email: string, role: (typeof USERS)[number]['role']) =>
      request(app)
        .post('/api/auth/login')
        .set(CSRF)
        .send({ email, password: uatPassword(role) });

    for (const u of USERS) {
      const res = await login(u.email, u.role);
      expect(res.status, u.email).toBe(200);
      expect(res.body.user.role).toBe(u.role);
      if (u.role === 'admin') continue; // the admin owns no notes

      const cookie = ([] as string[]).concat(res.headers['set-cookie'] ?? []).join('; ');
      const mine = ALL.filter((n) => n.author === u.email && !n.hidden).map((n) => n.title);
      const profile = await request(app).get(`/api/users/${res.body.user.id}/notes`).set('Cookie', cookie);
      expect(profile.status).toBe(200);
      expect(profile.body.notes.map((n: { title: string }) => n.title).sort()).toEqual([...mine].sort());

      const found = await request(app).get('/api/search').query({ q: 'uat', tab: 'notes' }).set('Cookie', cookie);
      expect(found.status).toBe(200);
      expect(found.body.items.length).toBeGreaterThan(0);
    }
  });

  it('OPS-TC25: a hidden note by Daniel Tan is the latest hidden and three reports stay open', async () => {
    await seedUat(pool);
    const { rows: hidden } = await pool.query(
      `SELECT u.usr_display_name AS author FROM "POST_T" p JOIN "USER_T" u ON u.usr_id = p.pst_usr_id
       WHERE p.pst_status = 'hidden' ORDER BY p.pst_updated_at DESC, p.pst_id DESC LIMIT 1`,
    );
    expect(hidden[0].author).toBe('Daniel Tan');
    const { rows: reports } = await pool.query(
      `SELECT rpt_status, rpt_reporter_id = p.pst_usr_id AS own FROM "REPORT_T" r JOIN "POST_T" p ON p.pst_id = r.rpt_pst_id`,
    );
    expect(reports).toHaveLength(3);
    expect(reports.every((r) => r.rpt_status === 'open' && !r.own)).toBe(true);
    const { rows: onHidden } = await pool.query(
      `SELECT COUNT(*) AS n FROM "REPORT_T" r JOIN "POST_T" p ON p.pst_id = r.rpt_pst_id WHERE p.pst_status = 'hidden'`,
    );
    expect(onHidden[0].n).toBe('2');
  });
});
