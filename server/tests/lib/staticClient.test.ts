import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vite-plus/test';
import { parseEnv } from '../../src/lib/env';
import { headerRule, staticClient } from '../../src/lib/staticClient';

const base = { DATABASE_URL: 'postgres://x', JWT_SECRET: 'x'.repeat(16) };
const errorOf = (source: NodeJS.ProcessEnv) => {
  try {
    parseEnv(source);
    return '';
  } catch (e) {
    return (e as Error).message;
  }
};

describe('Single-origin deploy (ADR 0116)', () => {
  it('DEP-TC24: SINGLE_ORIGIN drops the PROXY_SECRET requirement but needs CLIENT_DIST_DIR and exactly one hop', () => {
    const prod = {
      ...base,
      NODE_ENV: 'production',
      CLIENT_ORIGIN: 'https://app.example.com',
      STORAGE_DRIVER: 'r2',
      R2_ACCOUNT_ID: 'a',
      R2_ACCESS_KEY_ID: 'b',
      R2_SECRET_ACCESS_KEY: 'c',
      R2_BUCKET: 'd',
    };
    expect(errorOf({ ...prod, TRUST_PROXY: '1' })).toContain('PROXY_SECRET must be set');
    const single = { ...prod, SINGLE_ORIGIN: 'true', CLIENT_DIST_DIR: '/app/client/dist', TRUST_PROXY: '1' };
    expect(errorOf(single)).toBe('');
    expect(errorOf({ ...single, CLIENT_DIST_DIR: '' })).toContain('CLIENT_DIST_DIR is required');
    expect(errorOf({ ...single, TRUST_PROXY: '2' })).toContain('TRUST_PROXY must be 1');
    // Every other production guard still applies.
    expect(errorOf({ ...single, STORAGE_DRIVER: 'local' })).toContain('STORAGE_DRIVER must be r2');
    // CLIENT_ORIGIN falls back to Render's own URL only in single-origin mode.
    const { CLIENT_ORIGIN: _unset, ...noOrigin } = single;
    expect(errorOf(noOrigin)).toContain('CLIENT_ORIGIN or RENDER_EXTERNAL_URL is required');
    expect(parseEnv({ ...noOrigin, RENDER_EXTERNAL_URL: 'https://x.onrender.com' }).CLIENT_ORIGIN).toBe(
      'https://x.onrender.com',
    );
    expect(parseEnv({ ...base, RENDER_EXTERNAL_URL: 'https://x.onrender.com' }).CLIENT_ORIGIN).toBe(
      'http://localhost:5173',
    );
  });

  it('DEP-TC25: the built client is served with its _headers, falls back to index.html, and leaves /api alone', async () => {
    expect(headerRule('/*\n  A: 1\n# c\n/assets/*\n  B: 2\n', '/assets/*')).toEqual({ B: '2' });
    const dir = mkdtempSync(path.join(tmpdir(), 'notalah-client-'));
    mkdirSync(path.join(dir, 'assets'));
    writeFileSync(path.join(dir, 'index.html'), '<!doctype html><title>NotaLah</title>');
    writeFileSync(path.join(dir, 'assets', 'app.js'), 'console.log(1)');
    writeFileSync(
      path.join(dir, '_headers'),
      '/*\n  X-Frame-Options: DENY\n\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n',
    );
    const app = express();
    app.use(staticClient(dir));
    app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

    const page = await request(app).get('/note/42');
    expect(page.status).toBe(200);
    expect(page.text).toContain('NotaLah');
    expect(page.headers['x-frame-options']).toBe('DENY');
    expect(page.headers['cache-control']).not.toContain('immutable');

    const asset = await request(app).get('/assets/app.js');
    expect(asset.status).toBe(200);
    expect(asset.headers['cache-control']).toContain('immutable');

    const api = await request(app).get('/api/nothing');
    expect(api.status).toBe(404);
    expect(api.body).toEqual({ error: 'Not found' });
    expect((await request(app).get('/socket.io/')).status).toBe(404);
    expect((await request(app).get('/apiary')).text).toContain('NotaLah');
  });
});
