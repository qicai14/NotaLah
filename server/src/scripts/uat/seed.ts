import { deckSchema, FACULTIES } from '@notalah/shared';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import type { Pool, PoolClient } from 'pg';
import { reencodeImage } from '../../features/assets/image';
import { hashPassword } from '../../features/auth/passport';
import { assetRefs } from '../../features/notes/assetRefs';
import { SEARCH_DOC } from '../../features/notes/repository';
import { storage } from '../../lib/storage';
import { MODULES, REPORTS, USER_PROGRAMME, toDeck, uatPassword, type UatReport } from './data';
import { corpus, SHOWCASE, type Account, type CorpusNote, type NoteEngagement } from './corpus';
import { FACULTY_AUTHORS, FACULTY_NOTES, facultyEngagement } from './faculty';
import type { ImageName } from './slides';

export interface UatCounts {
  users: number;
  modules: number;
  notes: number;
  slides: number;
  reports: number;
  /** Likes, comments and Super Likes by seeded peers. */
  engagement: number;
}
export interface UatResult {
  db: string;
  inserted: UatCounts;
  skipped: UatCounts;
}

/**
 * Stores one bundled image as the author's upload, the way the upload route would, and returns its asset id. The key
 * comes from the database, author and image name, so a reseed overwrites the same file instead of leaving copies behind.
 */
async function seedImage(client: PoolClient, db: string, userId: number, name: ImageName): Promise<number> {
  const result = await reencodeImage(await readFile(new URL(`./assets/${name}.webp`, import.meta.url)));
  if (!result.ok) throw new Error(`Seed image ${name}: ${result.error}`);
  const { data, width, height } = result.image;
  const hex = createHash('sha256').update(`uat/${db}/${userId}/${name}`).digest('hex');
  const uuid = [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20, 32)].join('-');
  const key = `i/${uuid}.webp`;
  await storage.put(key, data);
  const { rows } = await client.query<{ id: number }>(
    `INSERT INTO "ASSET_T" (ast_usr_id, ast_kind, ast_key, ast_mime, ast_bytes, ast_width, ast_height, ast_status)
     VALUES ($1, 'image', $2, 'image/webp', $3, $4, $5, 'ready')
     ON CONFLICT (ast_key) DO UPDATE SET ast_status = 'ready'
     RETURNING ast_id AS "id"`,
    [userId, key, data.length, width, height],
  );
  return rows[0].id;
}

/** Peers' likes, comments and the lecturer's Super Like on a note that was just inserted; returns the rows added. */
async function seedEngagement(client: PoolClient, noteId: number, e: NoteEngagement | undefined): Promise<number> {
  if (!e) return 0;
  const likes = await client.query(
    `INSERT INTO "LIKE_T" (lik_usr_id, lik_pst_id, lik_created_at)
     SELECT u.usr_id, $1, NOW() - x.m * INTERVAL '1 minute'
     FROM unnest($2::TEXT[], $3::INT[]) AS x(email, m) JOIN "USER_T" u ON u.usr_email = x.email
     ON CONFLICT DO NOTHING`,
    [noteId, e.likes.map((l) => l.user), e.likes.map((l) => l.agoMin)],
  );
  const comments = await client.query(
    `INSERT INTO "COMMENT_T" (cmt_pst_id, cmt_usr_id, cmt_body, cmt_created_at)
     SELECT $1, u.usr_id, x.body, NOW() - x.m * INTERVAL '1 minute'
     FROM unnest($2::TEXT[], $3::TEXT[], $4::INT[]) AS x(email, body, m) JOIN "USER_T" u ON u.usr_email = x.email`,
    [noteId, e.comments.map((c) => c.user), e.comments.map((c) => c.body), e.comments.map((c) => c.agoMin)],
  );
  const verified = e.superLike
    ? await client.query(
        `INSERT INTO "VERIFICATION_T" (ver_pst_id, ver_usr_id, ver_created_at)
         SELECT $1, u.usr_id, NOW() - $3::INT * INTERVAL '1 minute' FROM "USER_T" u WHERE u.usr_email = $2
         ON CONFLICT DO NOTHING`,
        [noteId, e.superLike.user, e.superLike.agoMin],
      )
    : { rowCount: 0 };
  return (likes.rowCount ?? 0) + (comments.rowCount ?? 0) + (verified.rowCount ?? 0);
}

interface Plan {
  users: Account[];
  notes: CorpusNote[];
  engagement: NoteEngagement[];
  reports: UatReport[];
}

const ADMIN: Account = { email: 'admin@gmail.com', name: 'NotaLah Admin', role: 'admin', staffId: null };

/** The admin, the showcase authors and notes, the dev corpus and its peers; `faculty` adds the other faculties. */
function devPlan(faculty: boolean): Plan {
  const c = corpus('dev');
  return {
    users: [ADMIN, ...c.authors, ...c.peers, ...(faculty ? FACULTY_AUTHORS : [])],
    notes: [...SHOWCASE, ...c.notes, ...(faculty ? FACULTY_NOTES : [])],
    engagement: [...c.engagement, ...(faculty ? facultyEngagement(c.peers) : [])],
    reports: REPORTS,
  };
}

/** The held-out partition: its own four authors and peers, no showcase notes, admin or reports. */
function heldOutPlan(): Plan {
  const c = corpus('heldout');
  return { users: [...c.authors, ...c.peers], notes: c.notes, engagement: c.engagement, reports: [] };
}

/** Adds the UAT accounts (password per role: admin123, lecturer123, student123, or UAT_PASSWORD), modules, notes and peer engagement in one transaction; rows that already exist are left as they are. */
export const seedUat = (pool: Pool, password?: string): Promise<UatResult> => seedPlan(pool, devPlan(true), password);

/** What the replay measures (ADR 0117): the UAT seed without the other faculties' notes (ADR 0120). */
export const seedDevPartition = (pool: Pool): Promise<UatResult> => seedPlan(pool, devPlan(false));

/** Seeds only the held-out partition (#197); same rules as seedUat. */
export const seedHeldOut = (pool: Pool, password?: string): Promise<UatResult> =>
  seedPlan(pool, heldOutPlan(), password);

async function seedPlan(pool: Pool, plan: Plan, password?: string): Promise<UatResult> {
  const { users: USERS, notes: NOTES, reports: REPORTS } = plan;
  const decks = NOTES.map((n) => deckSchema.parse(toDeck(n)));
  const engagementOf = new Map(plan.engagement.map((e) => [`${e.author}|${e.title}`, e]));
  const hashes = new Map(
    await Promise.all(
      [...new Set(USERS.map((u) => u.role))].map(
        async (r) => [r, await hashPassword(password ?? uatPassword(r))] as const,
      ),
    ),
  );
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`SELECT pg_advisory_xact_lock(hashtext('notalah_uat_seed'))`);
    const { rows: dbRows } = await client.query<{ db: string }>('SELECT current_database() AS db');
    const inserted: UatCounts = { users: 0, modules: 0, notes: 0, slides: 0, reports: 0, engagement: 0 };

    for (const u of USERS) {
      const r = await client.query(
        `INSERT INTO "USER_T" (usr_email, usr_password_hash, usr_display_name, usr_role, usr_lecturer_status, usr_staff_id, usr_programme)
         VALUES ($1, $2, $3, $4::VARCHAR, CASE WHEN $4::VARCHAR = 'lecturer' THEN 'approved' END, $5, $6)
         ON CONFLICT (usr_email) DO NOTHING`,
        [
          u.email,
          hashes.get(u.role),
          u.name,
          u.role,
          u.staffId,
          u.programme ?? (u.role === 'lecturer' ? FACULTIES[0] : USER_PROGRAMME),
        ],
      );
      inserted.users += r.rowCount ?? 0;
    }
    // A DB seeded before ADR 0123 holds a programme for its lecturers; the insert above never updates them.
    await client.query(
      `UPDATE "USER_T" SET usr_programme = $1
       WHERE usr_email = ANY($2::TEXT[]) AND (usr_programme IS NULL OR usr_programme <> ALL($3::TEXT[]))`,
      [FACULTIES[0], USERS.filter((u) => u.role === 'lecturer').map((u) => u.email), [...FACULTIES]],
    );
    for (const m of MODULES) {
      const r = await client.query(
        `INSERT INTO "MODULE_T" (mod_code, mod_name, mod_programme) VALUES ($1, $2, $3) ON CONFLICT (mod_code) DO NOTHING`,
        [m.code, m.name, m.programme],
      );
      inserted.modules += r.rowCount ?? 0;
    }

    for (const n of NOTES) {
      const { rows } = await client.query<{ pst_id: number; pst_usr_id: number }>(
        `INSERT INTO "POST_T" (pst_usr_id, pst_mod_id, pst_title, pst_template, pst_aspect, pst_status, pst_visibility,
                               pst_published_at, pst_created_at, pst_updated_at)
         SELECT u.usr_id, m.mod_id, $3::VARCHAR, $4::VARCHAR, $7::VARCHAR, $6::VARCHAR, 'public',
                NOW() - ($5::INT * INTERVAL '1 hour'), NOW() - ($5::INT * INTERVAL '1 hour'),
                -- A hidden note is the most recently changed one, so it is the latest hidden.
                CASE WHEN $6::VARCHAR = 'hidden' THEN NOW() ELSE NOW() - ($5::INT * INTERVAL '1 hour') END
         FROM "USER_T" u, "MODULE_T" m
         WHERE u.usr_email = $1 AND m.mod_code = $2
           AND NOT EXISTS (SELECT 1 FROM "POST_T" p WHERE p.pst_usr_id = u.usr_id AND p.pst_title = $3::VARCHAR)
         RETURNING pst_id, pst_usr_id`,
        [n.author, n.module, n.title, n.theme, n.ageHours, n.hidden ? 'hidden' : 'published', n.aspect],
      );
      if (rows.length === 0) continue;
      const { pst_id: id, pst_usr_id: authorId } = rows[0];
      inserted.notes += 1;

      // Store the images the note's slides name, then build the deck again with their real ids.
      const names = new Set<ImageName>();
      toDeck(n, (name) => (names.add(name), 1));
      const assetIds = new Map<ImageName, number>();
      for (const name of names) assetIds.set(name, await seedImage(client, dbRows[0].db, authorId, name));
      const deck = deckSchema.parse(toDeck(n, (name) => assetIds.get(name)!));
      for (const assetId of new Set(assetRefs(deck.slides).map((r) => r.id))) {
        await client.query(
          `INSERT INTO "POST_ASSET_T" (pas_pst_id, pas_ast_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [id, assetId],
        );
      }
      for (const [j, s] of deck.slides.entries()) {
        const r = await client.query(
          `INSERT INTO "SLIDE_T" (sld_pst_id, sld_position, sld_doc, sld_notes) VALUES ($1, $2, $3, $4)
           ON CONFLICT (sld_pst_id, sld_position) DO NOTHING`,
          [id, j + 1, JSON.stringify({ background: s.background, elements: s.elements }), s.notes],
        );
        inserted.slides += r.rowCount ?? 0;
      }
      await client.query(`INSERT INTO "HASHTAG_T" (hsh_name) SELECT unnest($1::TEXT[]) ON CONFLICT DO NOTHING`, [
        n.tags,
      ]);
      await client.query(
        `INSERT INTO "POST_HASHTAG_T" (phs_pst_id, phs_hsh_id)
         SELECT $1, hsh_id FROM "HASHTAG_T" WHERE hsh_name = ANY($2::TEXT[]) ON CONFLICT DO NOTHING`,
        [id, n.tags],
      );
      await client.query(`UPDATE "POST_T" p SET pst_search_doc = ${SEARCH_DOC} WHERE p.pst_id = $1`, [id]);
      inserted.engagement += await seedEngagement(client, id, engagementOf.get(`${n.author}|${n.title}`));
    }
    for (const r of REPORTS) {
      const author = NOTES.find((n) => n.title === r.title)?.author;
      const res = await client.query(
        `INSERT INTO "REPORT_T" (rpt_pst_id, rpt_reporter_id, rpt_reason, rpt_details)
         SELECT p.pst_id, rep.usr_id, $4::VARCHAR, $5::VARCHAR
         FROM "POST_T" p JOIN "USER_T" a ON a.usr_id = p.pst_usr_id AND a.usr_email = $2, "USER_T" rep
         WHERE p.pst_title = $1::VARCHAR AND rep.usr_email = $3
           AND NOT EXISTS (SELECT 1 FROM "REPORT_T" x WHERE x.rpt_pst_id = p.pst_id AND x.rpt_reporter_id = rep.usr_id)`,
        [r.title, author, r.reporter, r.reason, r.details],
      );
      inserted.reports += res.rowCount ?? 0;
    }
    await client.query('COMMIT');

    const total: UatCounts = {
      users: USERS.length,
      modules: MODULES.length,
      notes: NOTES.length,
      slides: decks.reduce((sum, d) => sum + d.slides.length, 0),
      reports: REPORTS.length,
      engagement: plan.engagement.reduce((n, e) => n + e.likes.length + e.comments.length + (e.superLike ? 1 : 0), 0),
    };
    return {
      db: dbRows[0].db,
      inserted,
      skipped: {
        users: total.users - inserted.users,
        modules: total.modules - inserted.modules,
        notes: total.notes - inserted.notes,
        slides: total.slides - inserted.slides,
        reports: total.reports - inserted.reports,
        engagement: total.engagement - inserted.engagement,
      },
    };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw err;
  } finally {
    client.release();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { pool } = await import('../../lib/pool');
  try {
    const r = await seedUat(pool);
    console.log(`UAT seed on database ${r.db}`);
    console.log('inserted:', r.inserted);
    console.log('skipped (already present):', r.skipped);
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
