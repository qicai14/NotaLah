import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { complete } from '../../src/features/ai/provider';
import { env } from '../../src/lib/env';
import { pool } from '../../src/lib/pool';
import { insertUser, truncateAll } from '../helpers';

const saved = { url: env.AI_BASE_URL, key: env.AI_API_KEY, model: env.AI_MODEL };
beforeEach(truncateAll);
afterEach(() => {
  vi.unstubAllGlobals();
  Object.assign(env, { AI_BASE_URL: saved.url, AI_API_KEY: saved.key, AI_MODEL: saved.model });
});
afterAll(() => pool.end());

describe('AI provider against a local OpenAI-compatible server (#237)', () => {
  it('AI-TC58: a local base URL gets POST {base}/chat/completions with the model, messages and a Bearer placeholder key', async () => {
    Object.assign(env, { AI_BASE_URL: 'http://localhost:11434/v1/', AI_API_KEY: 'ollama', AI_MODEL: 'llama3.2' });
    const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () =>
      Response.json({ choices: [{ message: { content: '{}' } }], usage: { total_tokens: 12 } }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const messages = [{ role: 'user' as const, content: 'Hello' }];

    await complete(messages, 50, await insertUser(), AbortSignal.timeout(5_000));

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:11434/v1/chat/completions');
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer ollama');
    expect(JSON.parse(init.body as string)).toMatchObject({ model: 'llama3.2', messages, max_tokens: 50 });
  });
});
