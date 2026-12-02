import { describe, expect, it } from 'vite-plus/test';
import { demoEnv } from '../../src/scripts/uat/demo';
import { assertTestDatabase } from '../../src/scripts/uat/guard';

const LOCAL = 'postgres://u:p@127.0.0.1:5433/notalah?sslmode=disable';

describe('demo database environment (OPS-TC28)', () => {
  it.each(['localhost', '127.0.0.1', '[::1]'])('OPS-TC28: points a %s server at notalah_demo', (host) => {
    const out = demoEnv({ DATABASE_URL: `postgres://u:p@${host}:5433/notalah?sslmode=disable`, OTHER: 'kept' });
    expect(out.DATABASE_URL).toBe(`postgres://u:p@${host}:5433/notalah_demo?sslmode=disable`);
    expect(out.NODE_ENV).toBe('development');
    expect(out.OTHER).toBe('kept');
  });

  it('OPS-TC28: never carries a test run or a reset opt-in from the shell', () => {
    const out = demoEnv({ DATABASE_URL: LOCAL, NODE_ENV: 'test', UAT_RESET_DATABASE: 'notalah' });
    expect(out.NODE_ENV).toBe('development');
    expect(out.UAT_RESET_DATABASE).toBeUndefined();
  });

  it.each([
    ['production', { DATABASE_URL: LOCAL, NODE_ENV: 'production' }, /production/],
    ['Render', { DATABASE_URL: LOCAL, RENDER: 'true' }, /production/],
    ['a remote server', { DATABASE_URL: 'postgres://u:p@db.example.com/notalah' }, /local Postgres/],
    ['a ?host= override', { DATABASE_URL: `${LOCAL}&host=db.example.com` }, /local Postgres/],
    ['no DATABASE_URL', {}, /DATABASE_URL/],
  ])('OPS-TC28: refuses %s', (_, source, message) => {
    expect(() => demoEnv(source)).toThrow(message);
  });

  it('OPS-TC29: the demo opt-in opens notalah_demo only, and nothing opens it without the opt-in', () => {
    expect(() => assertTestDatabase('notalah_demo', 'notalah_demo')).not.toThrow();
    expect(() => assertTestDatabase('notalah_demo', undefined)).toThrow(/Refusing to reset/);
    expect(() => assertTestDatabase('notalah', 'notalah_demo')).toThrow(/Refusing to reset/);
    expect(() => assertTestDatabase('notalah_demo_2', 'notalah_demo')).toThrow(/Refusing to reset/);
  });
});
