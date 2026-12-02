// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import type { Aspect } from '@notalah/shared';
import { isLandscape, viewerVars } from '../../components/board/geometry';
import type { FeedNote } from '../../types';
import { NoteCard } from '../feed/NoteCard';
import NoteDetail from './NoteDetail';

// Layout is under test: slides, rail, comments and the annotation panel need their own providers.
vi.mock('../../components/board/SlideCarousel', () => ({ SlideCarousel: () => <div data-testid="carousel" /> }));
vi.mock('../../components/NoteActions', () => ({
  NoteActions: ({ annotations }: { annotations?: { onOpen: () => void } }) => (
    <button type="button" disabled={!annotations} onClick={annotations?.onOpen}>
      open annotations
    </button>
  ),
}));
vi.mock('./CommentPanel', () => ({ CommentPanel: () => null }));
vi.mock('../annotations/Annotations', () => ({
  AnnotationSheet: () => null,
  SelectionAnnotate: () => null,
  useHighlights: () => () => {},
}));
vi.mock('../auth/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('../auth/GuestPrompt', () => ({ useGuestPrompt: () => () => {} }));
let aspect: Aspect = '16:9';
vi.mock('../../lib/api', async (orig) => ({
  ...(await orig<typeof import('../../lib/api')>()),
  api: async (path: string) =>
    path.endsWith('/annotations') ? { annotationsOn: true, annotations: [] } : { note: note({ aspect }) },
}));
vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));

const note = (over: Partial<FeedNote>) =>
  ({
    id: 1,
    title: 'Normalisation',
    status: 'published',
    aspect: '16:9',
    author: { id: 2, displayName: 'Daniel Tan' },
    coauthors: [],
    hashtags: [],
    publishedAt: '2026-12-01T00:00:00Z',
    visibility: 'public',
    slides: [],
    slideCount: 0,
    assets: {},
    ...over,
  }) as unknown as FeedNote;

const card = (over: Partial<FeedNote>) => {
  render(
    <MemoryRouter>
      <NoteCard item={note(over)} guest weights={null} onOpenComments={() => {}} />
    </MemoryRouter>,
  );
  const article = screen.getByRole('article');
  return { article, box: screen.getByTestId('carousel').parentElement! };
};

const page = async (a: Aspect) => {
  aspect = a;
  render(
    <MemoryRouter initialEntries={['/notes/1']}>
      <Routes>
        <Route path="/notes/:id" element={<NoteDetail />} />
      </Routes>
    </MemoryRouter>,
  );
  await screen.findByRole('heading', { name: 'Normalisation' });
  return screen.getByRole('article');
};

afterEach(cleanup);

describe('desktop viewer sizing (#185)', () => {
  it('CLI-TC106: each aspect gives its width-over-height ratio and the widest slide that fits the height', () => {
    for (const [a, ratio] of [
      ['16:9', 16 / 9],
      ['4:5', 4 / 5],
      ['9:16', 9 / 16],
    ] as const) {
      const v = viewerVars(a, '100dvh', 12) as Record<string, string | number>;
      expect(v['--ratio']).toBeCloseTo(ratio);
      expect(v['--fit-w']).toBe(`calc(max(100dvh - 12rem, 14rem) * ${v['--ratio']})`);
    }
  });

  it('CLI-TC107: only a 16:9 note counts as landscape', () => {
    expect(isLandscape('16:9')).toBe(true);
    expect(isLandscape('4:5')).toBe(false);
    expect(isLandscape('9:16')).toBe(false);
  });

  it('CLI-TC108: a 16:9 feed card sizes its slide box to 16:9 on desktop and keeps one card per snap', () => {
    const { article, box } = card({});
    expect(Number(article.style.getPropertyValue('--ratio'))).toBeCloseTo(16 / 9);
    expect(article.style.getPropertyValue('--fit-w')).toContain('100cqh - 13rem');
    expect(box.className).toContain('md:aspect-(--ratio)');
    expect(article.className).toContain('h-full snap-start snap-always');
  });

  it('CLI-TC109: a 9:16 feed card with music leaves more height for the music chip', () => {
    const { article } = card({
      aspect: '9:16',
      music: { trackId: 1, volume: 50 } as FeedNote['music'],
    });
    expect(Number(article.style.getPropertyValue('--ratio'))).toBeCloseTo(9 / 16);
    expect(article.style.getPropertyValue('--fit-w')).toContain('100cqh - 19rem');
  });

  it('CLI-TC110: a 16:9 note page has no side column, so details sit below a full-width slide', async () => {
    const article = await page('16:9');
    expect(article.className).not.toContain('lg:grid');
    expect(screen.getByTestId('carousel').parentElement!.className).toContain('md:aspect-(--ratio)');
  });

  it('CLI-TC111: a 4:5 note page keeps details and comments in the right column', async () => {
    const article = await page('4:5');
    expect(article.className).toContain('lg:grid-cols-');
    expect(Number(article.style.getPropertyValue('--ratio'))).toBeCloseTo(4 / 5);
  });

  it('CLI-TC112: opening annotations on a 16:9 note moves the slide clear of the panel', async () => {
    const article = await page('16:9');
    const open = screen.getByRole('button', { name: 'open annotations' }) as HTMLButtonElement;
    await vi.waitFor(() => expect(open.disabled).toBe(false));
    expect(article.className).not.toContain('lg:pr-[26rem]');
    fireEvent.click(screen.getByRole('button', { name: 'open annotations' }));
    expect(article.className).toContain('lg:pr-[26rem]');
  });
});
