// True while the client believes a user is signed in; only then does a 401, or a guest-readable route answering as a guest, mean the session expired.
let signedIn = false;
export function setSignedIn(value: boolean): void {
  signedIn = value;
}

/** Where the API lives: empty in dev (the Vite proxy), the server's origin in production. */
export const apiOrigin = (): string => import.meta.env.VITE_API_URL ?? '';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public errors: Record<string, string> = {},
    /** The whole error body, for routes that answer with more than a message (a 423 names the lock holder). */
    public data: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

/**
 * Calls the server under /api. The httpOnly auth cookie travels with every call; the custom header is the CSRF
 * guard the server requires on state-changing requests (D35). A 401 on an authenticated call ends the session (UC03 1a).
 */
export async function api<T>(
  path: string,
  options: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const headers: Record<string, string> = { 'X-Requested-With': 'notalah' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${apiOrigin()}/api${path}`, {
    method: options.method ?? 'GET',
    headers,
    credentials: 'include',
    signal: options.signal,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const data = await res.json().catch(() => ({}));

  const expired = res.status === 401 || res.headers.get('X-Viewer') === 'guest'; // D45
  if (expired && signedIn && path !== '/auth/login') {
    signedIn = false;
    window.location.assign('/login?expired=1'); // full reload also drops in-memory auth state
  }
  if (!res.ok)
    throw new ApiError(res.status, data.error ?? 'Something went wrong. Please try again.', data.errors, data);
  return data as T;
}

/** Sends one file as multipart (the JSON `api` helper cannot), with the CSRF header every write needs (D35). */
export async function postFile<T>(path: string, file: File): Promise<T> {
  const body = new FormData();
  body.append('file', file);
  let res: Response;
  try {
    res = await fetch(`${apiOrigin()}/api${path}`, {
      method: 'POST',
      headers: { 'X-Requested-With': 'notalah' },
      credentials: 'include',
      body,
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Please try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error ?? 'Upload failed. Please try again.');
  return data.asset as T;
}

/** The server's 503 for an optional service (Unsplash, music) with no key; "paused" and "busy" 503s differ by message. */
export const NOT_CONFIGURED = 'Not configured in this build';
export const isNotConfigured = (e: unknown) =>
  e instanceof ApiError && e.status === 503 && /not configured/i.test(e.message);

export function errorText(e: unknown): string {
  if (e instanceof ApiError) return Object.values(e.errors ?? {})[0] || e.message;
  return 'Could not reach the server. Please try again.';
}
