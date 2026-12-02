// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';
import { WhyThisNote } from './WhyThisNote';

class NoopResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', NoopResizeObserver);

afterEach(cleanup);

describe('FR32 Why this note?', () => {
  it('CLI-TC104 shows each ranking score times its weight and the total for a feed item', () => {
    render(
      <WhyThisNote
        score={0.69}
        components={{ E: 0.5, R: 0.8, V: 1, M: 0.2 }}
        weights={{ engagement: 0.3, recency: 0.2, lecturerValidation: 0.35, relevance: 0.15 }}
        guest={false}
      />,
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
      '0.50 × 0.30 = 0.15',
      '0.80 × 0.20 = 0.16',
      '1.00 × 0.35 = 0.35',
      '0.20 × 0.15 = 0.03',
    ]);
    expect(panel.getByText('How its hashtags match the notes you engage with.')).toBeTruthy();
    expect(panel.getByText('Score').nextElementSibling?.textContent).toBe('0.69');
  });
});
