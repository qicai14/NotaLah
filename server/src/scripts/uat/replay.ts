import { pathToFileURL } from 'node:url';
import type { Pool } from 'pg';
import { getFeedPage, getFollowingPage } from '../../features/feed/service';
import { likeNote, logView } from '../../features/engagement/repository';
import { follow } from '../../features/users/repository';
import { assertTestDatabase } from './guard';
import { corpus, type Partition } from './corpus';
import { seedHeldOut, seedDevPartition } from './seed';

/**
 * Replay of the feed over every pair of liked notes (#197, ADR 0115). A fresh student follows the partition's authors,
 * opens and likes two notes of one module, and the lists are compared on what they offer next: the ranked feed against
 * the Following feed (newest first). `vp run server#uat:replay -- [dev|heldout] [--summary] [--explain]`.
 * It empties every table, so it only runs on a test database (or the database UAT_RESET_DATABASE names).
 */

/** The two modules the UAT student card offers. */
export const OFFERED_MODULES = ['UAT102-3-2', 'UAT103-3-2'] as const;
const TOP = 5;
const PAGE_LIMIT = 100;

export interface Listed {
  id: number;
  module: string | null;
}
export interface PairMetrics {
  /** Notes of the module among the first five that remain once the liked notes are dropped. */
  a: number;
  /** Reciprocal rank of the first remaining note of the module; 0 when there is none. */
  rr: number;
}

/** Metrics A and B for one list: drop the liked notes, then count the module in the first five and find its first rank. */
export function pairMetrics(list: readonly Listed[], liked: readonly number[], module: string): PairMetrics {
  const rest = list.filter((n) => !liked.includes(n.id));
  const first = rest.findIndex((n) => n.module === module);
  return { a: rest.slice(0, TOP).filter((n) => n.module === module).length, rr: first < 0 ? 0 : 1 / (first + 1) };
}

export interface PairRow {
  module: string;
  titles: [string, string];
  ranked: PairMetrics;
  newest: PairMetrics;
}
export interface Stats {
  n: number;
  rankedA: number;
  newestA: number;
  rankedMrr: number;
  newestMrr: number;
  higher: number;
  equal: number;
  lower: number;
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

function stats(rows: PairRow[]): Stats {
  const cmp = (r: PairRow) => Math.sign(r.ranked.a - r.newest.a);
  return {
    n: rows.length,
    rankedA: mean(rows.map((r) => r.ranked.a)),
    newestA: mean(rows.map((r) => r.newest.a)),
    rankedMrr: mean(rows.map((r) => r.ranked.rr)),
    newestMrr: mean(rows.map((r) => r.newest.rr)),
    higher: rows.filter((r) => cmp(r) > 0).length,
    equal: rows.filter((r) => cmp(r) === 0).length,
    lower: rows.filter((r) => cmp(r) < 0).length,
  };
}

/** One entry per module present, then the overall figures (`module` is "all"). */
export function summarise(rows: PairRow[]): { module: string; stats: Stats }[] {
  const modules = [...new Set(rows.map((r) => r.module))].sort();
  return [
    ...modules.map((module) => ({ module, stats: stats(rows.filter((r) => r.module === module)) })),
    { module: 'all', stats: stats(rows) },
  ];
}

/** Reads the connected database's name and refuses unless it is a test database; the replay empties every table. */
export async function guardedDatabase(pool: Pick<Pool, 'query'>): Promise<string> {
  const { rows } = await pool.query<{ name: string }>('SELECT current_database() AS name');
  assertTestDatabase(rows[0].name);
  return rows[0].name;
}

const NO_PASSWORD = `$2b$04$${'x'.repeat(53)}`;

interface ExplainLine {
  title: string;
  module: string | null;
  score: number;
  E: number;
  R: number;
  V: number;
  M: number;
}

async function replayPair(pool: Pool, asOf: Date, authorIds: number[], noteIds: [number, number], module: string) {
  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO "USER_T" (usr_email, usr_password_hash, usr_display_name, usr_role)
     VALUES ('replay-viewer@example.invalid', $1, 'Replay viewer', 'student') RETURNING usr_id AS "id"`,
    [NO_PASSWORD],
  );
  const viewer = rows[0].id;
  try {
    for (const a of authorIds) await follow(viewer, a);
    for (const id of noteIds) {
      await logView(id, viewer);
      await likeNote(id, viewer);
    }
    // The viewer acted "just before" asOf, so the interest it built counts at full weight.
    await pool.query(`UPDATE "INTERACTION_T" SET int_created_at = $2 WHERE int_usr_id = $1`, [viewer, asOf]);

    const ranked: (Listed & { title: string; score: number; E: number; R: number; V: number; M: number })[] = [];
    for (let page = 1; ;) {
      const p = await getFeedPage(viewer, page, asOf);
      for (const n of p.items) {
        ranked.push({ id: n.id, title: n.title, module: n.module?.code ?? null, score: n.score, ...n.components });
      }
      if (p.nextPage === null) break;
      page = p.nextPage;
    }
    const following = await getFollowingPage(viewer, { cursor: null, limit: PAGE_LIMIT }, asOf);
    const newest = following.items.map((n) => ({ id: n.id, module: n.module?.code ?? null }));
    const top: ExplainLine[] = ranked.filter((n) => !noteIds.includes(n.id)).slice(0, TOP);
    return { ranked: pairMetrics(ranked, noteIds, module), newest: pairMetrics(newest, noteIds, module), top };
  } finally {
    await pool.query(`DELETE FROM "INTERACTION_T" WHERE int_usr_id = $1`, [viewer]);
    await pool.query(`DELETE FROM "LIKE_T" WHERE lik_usr_id = $1`, [viewer]);
    await pool.query(`DELETE FROM "FOLLOW_T" WHERE fol_follower_id = $1`, [viewer]);
    await pool.query(`DELETE FROM "USER_T" WHERE usr_id = $1`, [viewer]); // its feed snapshots cascade
  }
}

export interface ReplayOptions {
  partition: Partition;
  summary: boolean;
  explain: boolean;
  /** Only the first this many pairs per module (tests); every pair when omitted. */
  pairsPerModule?: number;
}

/** Empties the test database, seeds the partition, and replays every liked pair; prints as it goes. */
export async function runReplay(
  pool: Pool,
  { partition, summary, explain, pairsPerModule }: ReplayOptions,
): Promise<PairRow[]> {
  await guardedDatabase(pool);
  const { rows: tables } = await pool.query<{ t: string }>(
    `SELECT quote_ident(tablename) AS t FROM pg_tables
     WHERE schemaname = 'public' AND tablename NOT IN ('schema_migrations', 'MODULE_T')`,
  );
  if (tables.length) await pool.query(`TRUNCATE ${tables.map((r) => r.t).join(', ')} RESTART IDENTITY CASCADE`);
  await (partition === 'dev' ? seedDevPartition(pool) : seedHeldOut(pool));
  const asOf = (await pool.query<{ t: Date }>('SELECT NOW() AS t')).rows[0].t;

  const authors = corpus(partition).authors.map((a) => a.email);
  const { rows: authorRows } = await pool.query<{ id: number }>(
    `SELECT usr_id AS "id" FROM "USER_T" WHERE usr_email = ANY($1::TEXT[])`,
    [authors],
  );
  const { rows: notes } = await pool.query<{ id: number; title: string; module: string }>(
    `SELECT p.pst_id AS "id", p.pst_title AS "title", m.mod_code AS "module"
     FROM "POST_T" p JOIN "MODULE_T" m ON m.mod_id = p.pst_mod_id
     WHERE p.pst_status = 'published' AND p.pst_usr_id = ANY($1::INT[]) ORDER BY p.pst_id`,
    [authorRows.map((r) => r.id)],
  );

  // The newest-first list is read as one Following page.
  if (notes.length > PAGE_LIMIT) throw new Error(`Replay reads at most ${PAGE_LIMIT} notes per list`);
  const out: PairRow[] = [];
  for (const module of OFFERED_MODULES) {
    const inModule = notes.filter((n) => n.module === module);
    const pairs = inModule.flatMap((a, i) => inModule.slice(i + 1).map((b) => [a, b] as const));
    for (const [a, b] of pairs.slice(0, pairsPerModule)) {
      const r = await replayPair(
        pool,
        asOf,
        authorRows.map((x) => x.id),
        [a.id, b.id],
        module,
      );
      const row: PairRow = { module, titles: [a.title, b.title], ranked: r.ranked, newest: r.newest };
      out.push(row);
      if (!summary) {
        console.log(
          `${module} | ${a.title} + ${b.title} | A ranked ${r.ranked.a} newest ${r.newest.a} | RR ranked ${r.ranked.rr.toFixed(3)} newest ${r.newest.rr.toFixed(3)}`,
        );
      }
      if (explain) {
        for (const t of r.top) {
          console.log(
            `    ${t.module === module ? '*' : ' '} ${t.title} | S ${t.score.toFixed(3)} E ${t.E.toFixed(3)} R ${t.R.toFixed(3)} V ${t.V.toFixed(3)} M ${t.M.toFixed(3)}`,
          );
        }
      }
    }
  }
  console.log(`Replay ${partition}: ${notes.length} published notes, asOf ${asOf.toISOString()}`);
  for (const { module, stats: s } of summarise(out)) {
    console.log(
      `${module.padEnd(10)} n=${s.n} | A ranked ${s.rankedA.toFixed(3)} newest ${s.newestA.toFixed(3)} | MRR ranked ${s.rankedMrr.toFixed(3)} newest ${s.newestMrr.toFixed(3)} | ranked A higher ${s.higher} equal ${s.equal} lower ${s.lower}`,
    );
  }
  return out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { pool } = await import('../../lib/pool');
  const args = process.argv.slice(2).filter((a) => a !== '--');
  try {
    await runReplay(pool, {
      partition: args.includes('heldout') ? 'heldout' : 'dev',
      summary: args.includes('--summary'),
      explain: args.includes('--explain'),
    });
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
