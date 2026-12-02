import { execSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEMO_DATABASE = 'notalah_demo';
const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

/** The environment that points the app at the demo database, on the same local Postgres as DATABASE_URL (#175). */
export function demoEnv(source: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  if (source.NODE_ENV === 'production' || source.RENDER === 'true')
    throw new Error('The demo database is not for production');
  if (!source.DATABASE_URL) throw new Error('DATABASE_URL is required (see .env.example)');
  const url = new URL(source.DATABASE_URL);
  // A ?host= parameter overrides the URL's host.
  if (!LOCAL_HOSTS.includes(url.hostname) || url.searchParams.has('host')) {
    throw new Error('The demo database needs a local Postgres: DATABASE_URL points at another machine');
  }
  url.pathname = `/${DEMO_DATABASE}`;
  return { ...source, NODE_ENV: 'development', DATABASE_URL: url.href, UAT_RESET_DATABASE: undefined };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    // Loads the root .env into process.env.
    await import('../../lib/env');
    const env = demoEnv(process.env);
    const cwd = path.resolve(import.meta.dirname, '../../../..');
    const run = (command: string, extra: NodeJS.ProcessEnv = {}) =>
      execSync(command, { cwd, stdio: 'inherit', env: { ...env, ...extra } });
    if (process.argv[2] === 'reset') {
      run('vp run db:up');
      // dbmate creates the database when it is missing.
      run('vp run server#db:migrate');
      run('vp run server#uat:reset', { UAT_RESET_DATABASE: DEMO_DATABASE });
    } else {
      run('vp run dev');
    }
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
    process.exitCode = 1;
  }
}
