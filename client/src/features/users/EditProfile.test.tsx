// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import type { LecturerStatus } from '../../types';
import EditProfile from './EditProfile';

let lecturerStatus: LecturerStatus | null = null;
vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({ user: { id: 1, lecturerStatus }, setUser: vi.fn() }),
}));

beforeEach(() => {
  vi.stubEnv('VITE_API_URL', '');
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      status: 200,
      ok: true,
      headers: new Headers(),
      json: () =>
        Promise.resolve({ user: { displayName: 'Dr Ann', programme: null, bio: null }, items: [], users: [] }),
    })),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const open = () =>
  render(
    <MemoryRouter>
      <EditProfile />
    </MemoryRouter>,
  );

describe('EditProfile faculty', () => {
  it.each(['pending', 'approved'] as const)('CLI-TC127: a %s lecturer edits a Faculty', async (status) => {
    lecturerStatus = status;
    open();
    expect(await screen.findByLabelText('Faculty')).toBeTruthy();
    expect(screen.queryByLabelText('Programme')).toBeNull();
  });

  it('CLI-TC127: a student and a rejected lecturer edit a Programme', async () => {
    for (const status of [null, 'rejected'] as const) {
      lecturerStatus = status;
      open();
      expect(await screen.findByLabelText('Programme')).toBeTruthy();
      expect(screen.queryByLabelText('Faculty')).toBeNull();
      cleanup();
    }
  });
});
