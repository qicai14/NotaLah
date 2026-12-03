import compression from 'compression';
import cors from 'cors';
import express, { type ErrorRequestHandler } from 'express';
import helmet from 'helmet';
import { env } from './lib/env';
import { reportError } from './lib/errorReporting';
import { requestLogger } from './lib/logger';
import { requireProxy } from './lib/proxySecret';
import { passport } from './features/auth/passport';
import { aiRouter } from './features/ai/routes';
import { adminRouter } from './features/moderation/routes';
import { assetsRouter } from './features/assets/routes';
import { authRouter } from './features/auth/routes';
import { annotationsRouter } from './features/annotations/routes';
import { collaborationRouter } from './features/collaboration/routes';
import { readLimiter, writeLimiter } from './features/auth/rateLimit';
import { engagementRouter } from './features/engagement/routes';
import { feedRouter } from './features/feed/routes';
import { musicRouter } from './features/music/routes';
import { messagingRouter } from './features/messaging/routes';
import { healthRouter } from './lib/health';
import { staticClient } from './lib/staticClient';
import { modulesRouter, programmesRouter, termsRouter } from './features/modules/routes';
import { notesRouter } from './features/notes/routes';
import { notificationsRouter } from './features/notifications/routes';
import { searchRouter } from './features/search/routes';
import { unsplashRouter } from './features/unsplash/routes';
import { usageRouter } from './features/usage/routes';
import { usersRouter } from './features/users/routes';
import { verificationRouter } from './features/verification/routes';

export const app = express();

// `loopback` trusts the Vite dev proxy; production trusts exactly the proxy hops (2: the Pages Function, then Render), so req.ip is the client (D17, D65, D74).
app.set('trust proxy', env.TRUST_PROXY);

app.use(requestLogger);
app.use(helmet());
// Ranged file streams (asset images and video) stay uncompressed so byte ranges and the served-bytes count hold (R11).
app.use(compression({ filter: (req, res) => !res.getHeader('Accept-Ranges') && compression.filter(req, res) }));
// Dev (Vite proxy) and production (Pages proxy, D74) are same-origin; this serves a client built with VITE_API_URL elsewhere.
app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
    credentials: true,
    allowedHeaders: ['Content-Type', 'X-Requested-With'],
    exposedHeaders: ['X-Viewer'],
  }),
);

app.use(requireProxy);

// CSRF (D35): a cross-site page cannot add this header without a preflight, which CORS refuses for other origins.
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
app.use('/api', (req, res, next) => {
  if (SAFE_METHODS.has(req.method) || req.get('X-Requested-With') === 'notalah') return next();
  res.status(403).json({ error: 'Forbidden' });
});
// Write limit per user, or per IP when signed out, counted in Postgres so it holds across instances (D40).
app.use('/api', (req, res, next) => (SAFE_METHODS.has(req.method) ? next() : writeLimiter(req, res, next)));
// Read limit, keyed the same way (D81); health polls and asset files (fileLimiter) are not counted.
const OWN_READ_LIMIT = /^\/(?:health$|assets\/[^/]+\/file$|share\/[^/]+\/assets\/)/;
const READ_METHODS = new Set(['GET', 'HEAD']); // Express answers HEAD with the GET handler
app.use('/api', (req, res, next) =>
  READ_METHODS.has(req.method) && !OWN_READ_LIMIT.test(req.path) ? readLimiter(req, res, next) : next(),
);
// A full deck (30 slides of up to 48 KB, R21) outgrows the global limit; the first parser to run wins, the later one skips.
app.use('/api/notes', express.json({ limit: '2mb' }));
app.use(express.json({ limit: '1mb' }));
app.use(passport.initialize());

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin/usage', usageRouter);
app.use('/api/ai', aiRouter);
app.use('/api/admin', adminRouter);
app.use('/api/modules', modulesRouter);
app.use('/api/programmes', programmesRouter);
app.use('/api/terms', termsRouter);
app.use('/api/feed', feedRouter);
app.use('/api/search', searchRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api', verificationRouter);
app.use('/api', collaborationRouter); // before notesRouter so /notes/shared is not read as a note id
app.use('/api', messagingRouter);
app.use('/api', annotationsRouter);
app.use('/api', engagementRouter); // before notesRouter so its /notes/:id/* routes authenticate once
app.use('/api/assets', assetsRouter);
app.use('/api/notes', notesRouter);
app.use('/api/music', musicRouter);
app.use('/api/unsplash', unsplashRouter);
app.use('/api/users', usersRouter);
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Single-origin deploy (ADR 0116): the built client, with the headers Pages would have sent.
if (env.SINGLE_ORIGIN && env.CLIENT_DIST_DIR) app.use(staticClient(env.CLIENT_DIST_DIR));

// Express 5 forwards rejected async handlers here.
const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const status = typeof err?.status === 'number' ? err.status : 500;
  if (status >= 500) {
    res.err = err;
    reportError(err, { requestId: req.id as string });
  }
  res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message });
};
app.use(errorHandler);
