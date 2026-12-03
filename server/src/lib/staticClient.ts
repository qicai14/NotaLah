import { readFileSync } from 'node:fs';
import path from 'node:path';
import express, { Router } from 'express';

/** Header lines of one rule in a Cloudflare Pages `_headers` file; empty when the file or rule is missing. */
export function headerRule(text: string, pattern: string): Record<string, string> {
  const out: Record<string, string> = {};
  let active = false;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    if (!/^\s/.test(line)) active = line.trim() === pattern;
    else if (active) {
      const i = line.indexOf(':');
      if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return out;
}

const readText = (file: string) => {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return '';
  }
};

/**
 * Serves the built client with the single-page fallback and the headers Pages would send (ADR 0116). Requests under
 * /api and /socket.io are never answered here.
 */
export function staticClient(dir: string): Router {
  const root = path.resolve(dir);
  const headers = readText(path.join(root, '_headers'));
  const all = headerRule(headers, '/*');
  const hashed = headerRule(headers, '/assets/*');
  const router = Router();
  router.use((req, res, next) => {
    if (/^\/(?:api|socket\.io)(?:\/|$)/.test(req.path)) return next('router');
    res.set(all);
    next();
  });
  router.use(
    express.static(root, {
      index: false,
      setHeaders: (res, file) => {
        if (file.includes(`${path.sep}assets${path.sep}`)) res.set(hashed);
      },
    }),
  );
  router.get(/.*/, (_req, res, next) => {
    res.sendFile(path.join(root, 'index.html'), (err) => err && next());
  });
  return router;
}
