import { FACULTIES } from '@notalah/shared';
import { pool } from '../../lib/pool';

interface AdminModule {
  id: number;
  code: string;
  name: string;
  programme: string;
  noteCount: number;
}

interface ModuleRow {
  id: number;
  code: string;
  name: string;
  programme: string;
}

export async function listModules(): Promise<ModuleRow[]> {
  const { rows } = await pool.query<ModuleRow>(
    `SELECT mod_id AS "id", mod_code AS "code", mod_name AS "name", mod_programme AS "programme"
     FROM "MODULE_T" ORDER BY mod_code`,
  );
  return rows;
}

export async function moduleExists(id: number): Promise<boolean> {
  const { rowCount } = await pool.query(`SELECT 1 FROM "MODULE_T" WHERE mod_id = $1`, [id]);
  return rowCount === 1;
}

export async function listProgrammes(): Promise<string[]> {
  const { rows } = await pool.query<{ mod_programme: string }>(
    `SELECT DISTINCT mod_programme FROM "MODULE_T" ORDER BY mod_programme`,
  );
  return rows.map((r) => r.mod_programme);
}

/** True when the catalogue has the programme, or (with userId) the user already holds it, so legacy values can be re-saved. */
export async function programmeExists(programme: string, userId?: number): Promise<boolean> {
  const { rows } = await pool.query<{ ok: boolean }>(
    `SELECT EXISTS (SELECT 1 FROM "MODULE_T" WHERE mod_programme = $1)
         OR EXISTS (SELECT 1 FROM "USER_T" WHERE usr_id = $2 AND usr_programme = $1) AS "ok"`,
    [programme, userId ?? null],
  );
  return rows[0].ok;
}

/**
 * The error for a programme-column value, or null when it is allowed. Lecturers hold a faculty (fixed list in code,
 * ADR 0123), everyone else a catalogue programme; either may re-save the value the user already holds.
 */
export async function programmeError(value: string, lecturer: boolean, userId?: number): Promise<string | null> {
  if (!lecturer) return (await programmeExists(value, userId)) ? null : 'Choose a programme from the list';
  if ((FACULTIES as readonly string[]).includes(value)) return null;
  if (userId === undefined) return 'Choose a faculty from the list';
  const { rows } = await pool.query(`SELECT 1 FROM "USER_T" WHERE usr_id = $1 AND usr_programme = $2`, [
    userId ?? null,
    value,
  ]);
  return rows.length ? null : 'Choose a faculty from the list';
}

const MODULE_SELECT = `SELECT m.mod_id AS "id", m.mod_code AS "code", m.mod_name AS "name", m.mod_programme AS "programme",
       (SELECT COUNT(*)::INT FROM "POST_T" p WHERE p.pst_mod_id = m.mod_id AND p.pst_status = 'published') AS "noteCount"
FROM "MODULE_T" m`;

export async function listAdminModules(): Promise<AdminModule[]> {
  const { rows } = await pool.query<AdminModule>(`${MODULE_SELECT} ORDER BY m.mod_code`);
  return rows;
}

/** Throws a unique violation when the code exists; the caller maps it to 409. */
export async function createModule(m: { code: string; name: string; programme: string }): Promise<AdminModule> {
  const { rows } = await pool.query<AdminModule>(
    `INSERT INTO "MODULE_T" (mod_code, mod_name, mod_programme) VALUES ($1, $2, $3)
     RETURNING mod_id AS "id", mod_code AS "code", mod_name AS "name", mod_programme AS "programme", 0 AS "noteCount"`,
    [m.code, m.name, m.programme],
  );
  return rows[0];
}

/** Renames a module; omitted fields keep their value. Undefined when the id is unknown. */
export async function updateModule(
  id: number,
  p: { name?: string; programme?: string },
): Promise<AdminModule | undefined> {
  const { rowCount } = await pool.query(
    `UPDATE "MODULE_T" SET mod_name = COALESCE($2, mod_name), mod_programme = COALESCE($3, mod_programme)
     WHERE mod_id = $1`,
    [id, p.name ?? null, p.programme ?? null],
  );
  if (!rowCount) return undefined;
  const { rows } = await pool.query<AdminModule>(`${MODULE_SELECT} WHERE m.mod_id = $1`, [id]);
  return rows[0];
}

export interface Term {
  id: number;
  name: string;
  /** YYYY-MM-DD, inclusive. */
  startDate: string;
  /** YYYY-MM-DD, inclusive. */
  endDate: string;
}

// to_char keeps DATE values as calendar strings; pg would turn them into JS Dates at local midnight.
const TERM_COLS = `trm_id AS "id", trm_name AS "name", to_char(trm_start_date, 'YYYY-MM-DD') AS "startDate",
       to_char(trm_end_date, 'YYYY-MM-DD') AS "endDate"`;

/** Academic terms, newest first (FR15). */
export async function listTerms(): Promise<Term[]> {
  const { rows } = await pool.query<Term>(
    `SELECT ${TERM_COLS} FROM "TERM_T" ORDER BY trm_start_date DESC, trm_id DESC`,
  );
  return rows;
}

export async function getTerm(id: number): Promise<Term | undefined> {
  const { rows } = await pool.query<Term>(`SELECT ${TERM_COLS} FROM "TERM_T" WHERE trm_id = $1`, [id]);
  return rows[0];
}

type TermInput = Omit<Term, 'id'>;

/** Throws a unique violation when the name exists; the caller maps it to 409. */
export async function createTerm(t: TermInput): Promise<Term> {
  const { rows } = await pool.query<Term>(
    `INSERT INTO "TERM_T" (trm_name, trm_start_date, trm_end_date) VALUES ($1, $2, $3) RETURNING ${TERM_COLS}`,
    [t.name, t.startDate, t.endDate],
  );
  return rows[0];
}

/** Replaces a term; undefined when the id is unknown. Throws a unique violation when another term has the name. */
export async function updateTerm(id: number, t: TermInput): Promise<Term | undefined> {
  const { rows } = await pool.query<Term>(
    `UPDATE "TERM_T" SET trm_name = $2, trm_start_date = $3, trm_end_date = $4 WHERE trm_id = $1 RETURNING ${TERM_COLS}`,
    [id, t.name, t.startDate, t.endDate],
  );
  return rows[0];
}

export async function deleteTerm(id: number): Promise<boolean> {
  const { rowCount } = await pool.query(`DELETE FROM "TERM_T" WHERE trm_id = $1`, [id]);
  return rowCount === 1;
}
