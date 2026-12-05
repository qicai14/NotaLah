// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { HashtagInput } from './HashtagInput';

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  const hashtags = [
    { name: 'networks', noteCount: 3 },
    { name: 'netsec', noteCount: 1 },
  ];
  fetchMock = vi.fn(async () => Response.json({ hashtags }));
  vi.stubGlobal('fetch', fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function Harness({ start = [] as string[] }) {
  const [tags, setTags] = useState(start);
  return (
    <>
      <HashtagInput value={tags} onChange={setTags} />
      <output>{tags.join(' ')}</output>
    </>
  );
}
const box = () => screen.getByRole('combobox') as HTMLInputElement;
const type = (value: string) => fireEvent.change(box(), { target: { value } });
const key = (k: string) => fireEvent.keyDown(box(), { key: k });
const tags = () => screen.getByRole('status').textContent;

describe('hashtag suggestions (#210)', () => {
  it('CLI-TC123: arrows and Enter pick a suggestion, Escape closes the list, a click picks too', async () => {
    render(<Harness />);
    type('#Net');
    await screen.findByRole('option', { name: /#networks/ });
    expect(String(fetchMock.mock.calls[0][0])).toContain('/search/hashtags?q=net');
    expect(box().getAttribute('aria-expanded')).toBe('true');

    key('ArrowDown');
    key('ArrowDown');
    const second = screen.getByRole('option', { name: /#netsec/ });
    expect(second.getAttribute('aria-selected')).toBe('true');
    expect(box().getAttribute('aria-activedescendant')).toBe(second.id);
    key('Enter');
    expect(tags()).toBe('netsec');
    expect(box().value).toBe('');

    type('net');
    await screen.findByRole('option', { name: /#networks/ });
    expect(screen.queryByRole('option', { name: /#netsec/ })).toBeNull(); // already chosen
    key('Escape');
    expect(screen.queryByRole('option')).toBeNull();
    expect(box().value).toBe('net');
    key('ArrowDown');
    fireEvent.click(screen.getByRole('option', { name: /#networks/ }));
    expect(tags()).toBe('netsec networks');
  });

  it('CLI-TC124: a new hashtag can still be typed, and the 5-tag limit and validation hold', async () => {
    render(<Harness start={['a', 'b', 'c', 'd']} />);
    type('net');
    await screen.findByRole('option', { name: /#networks/ });
    key('Enter'); // nothing highlighted: the typed text is the tag
    expect(tags()).toBe('a b c d net');
    type('netw');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole('option')).toBeNull();
    key('Enter');
    expect(screen.getByRole('alert').textContent).toBe('Maximum 5 hashtags');
    type('no way');
    key('Enter');
    expect(screen.getByRole('alert').textContent).toContain('is not valid');
  });
});
