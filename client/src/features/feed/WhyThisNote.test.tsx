// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import type { FeedNote } from '../../types';
import { NoteCard } from './NoteCard';

// The card's slides and action rail need their own providers and are not under test.
vi.mock('../../components/NoteActions', () => ({ NoteActions: () => null }));
vi.mock('../../components/board/SlideCarousel', () => ({ SlideCarousel: () => null }));

class NoopResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', NoopResizeObserver);
vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));

// The fields of a ranked feed item that the card reads.
const item = {
  id: 1,
  title: 'Normalisation',
  author: { id: 2, displayName: 'Daniel Tan' },
  coauthors: [],
  hashtags: [],
  publishedAt: '2026-12-01T00:00:00Z',
  visibility: 'public',
  slides: [],
  slideCount: 0,
  score: 0.66,
  components: { E: 0.5, R: 0.8, V: 1, M: 0.2 },
} as unknown as FeedNote;

afterEach(cleanup);

describe('FR32 Why this note?', () => {
  it('CLI-TC104 a feed card shows each ranking score times its weight and the total', () => {
    render(
      <MemoryRouter>
        <NoteCard
          item={item}
          guest={false}
          weights={{ engagement: 0.24, recency: 0.25, lecturerValidation: 0.3, relevance: 0.21 }}
          onOpenComments={() => {}}
        />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: /why this note/i }));

    const panel = within(screen.getByRole('dialog'));
    expect(panel.getAllByRole('term').map((t) => t.textContent)).toEqual([
      'Engagement (E)',
      'Recency (R)',
      'Lecturer validation (V)',
      'Hashtag match (M)',
    ]);
    expect(panel.getAllByRole('definition').map((d) => d.textContent)).toEqual([
      '0.50 × 0.24 = 0.12',
      '0.80 × 0.25 = 0.20',
      '1.00 × 0.30 = 0.30',
      '0.20 × 0.21 = 0.04',
    ]);
    expect(panel.getByText('How its hashtags match the notes you engage with.')).toBeTruthy();
    expect(panel.getByText('Score').nextElementSibling?.textContent).toBe('0.66');
  });
});
