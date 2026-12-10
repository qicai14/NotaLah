// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Editor } from '@tiptap/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test';
import { deckSchema, type El, LIMITS, type SlideElement } from '@notalah/shared';
import { ElementBar } from './ElementBar';
import { makeCode, makeImage, makeShape, makeText, TEXT_EXTENSIONS } from './elements';
import { PhotosPanel, UploadsPanel } from './MediaPanels';
import { PanelBody, type Details } from './Panels';
import { emptyDeck, useEditor } from './store';

const s = () => useEditor.getState();
const slide = () => s().deck.slides[s().activeSlide];
const first = <T extends SlideElement['type']>() => slide().elements[0] as El<T>;
const button = (name: string) => screen.getByRole('button', { name });
const pressed = (name: string) => button(name).getAttribute('aria-pressed');
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const valid = () => deckSchema.safeParse(s().deck).success;

const details: Details = {
  moduleId: '',
  hashtags: [],
  errors: {},
  modules: [],
  modulesError: null,
  setModuleId: () => {},
  setHashtags: () => {},
};

const json = (body: unknown, status = 200) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));
const upload = { id: 9, width: 800, height: 600, url: '/api/assets/9/file' };
const past = { id: 4, width: 640, height: 480, url: '/api/assets/4/file' };
const png = new File(['x'], 'diagram.png', { type: 'image/png' });
const pick = (file: File) => fireEvent.change(screen.getByLabelText(/Upload an image/), { target: { files: [file] } });

beforeEach(() => s().load(emptyDeck()));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('text formatting from the element bar', () => {
  beforeEach(() => s().addElement({ ...makeText('body', 1250), html: '<p>Hash tables</p>', weight: 400 }));

  it('CLI-TC110: Size and Text colour change the selected text box, within the limits and as undo steps', () => {
    render(<ElementBar />);
    type('Size', '72');
    expect(first<'text'>().size).toBe(72);
    type('Size', '2');
    expect(first<'text'>().size).toBe(8);
    type('Size', '9000');
    expect(first<'text'>().size).toBe(400);
    type('Size', '');
    expect(first<'text'>().size).toBe(400); // a cleared field changes nothing
    type('Text colour', '#b91c1c');
    expect(first<'text'>().color).toBe('#b91c1c');
    expect(valid()).toBe(true);
    s().undo();
    expect(first<'text'>()).toMatchObject({ color: makeText('body', 1250).color, size: 400 });
  });

  it('CLI-TC111: the alignment buttons set left, centre, right or justify and show which is on', () => {
    render(<ElementBar />);
    const labels = ['Align left', 'Align centre', 'Align right', 'Justify'];
    const states = () => labels.map(pressed);
    expect(states()).toEqual(['true', 'false', 'false', 'false']);
    for (const [label, align] of [
      ['Align centre', 'center'],
      ['Align right', 'right'],
      ['Justify', 'justify'],
      ['Align left', 'left'],
    ] as const) {
      fireEvent.click(button(label));
      expect(first<'text'>().align).toBe(align);
      expect(states()).toEqual(labels.map((l) => String(l === label)));
    }
    expect(valid()).toBe(true);
  });

  it('CLI-TC112: the bulleted and numbered list buttons turn a whole text box into a list and back', () => {
    render(<ElementBar />);
    const states = () => ['Bulleted list (whole box)', 'Numbered list (whole box)'].map(pressed);
    expect(states()).toEqual(['false', 'false']);
    fireEvent.click(button('Bulleted list (whole box)'));
    expect(first<'text'>().html).toBe('<ul><li><p>Hash tables</p></li></ul>');
    expect(states()).toEqual(['true', 'false']);
    fireEvent.click(button('Numbered list (whole box)'));
    expect(first<'text'>().html).toBe('<ol><li><p>Hash tables</p></li></ol>');
    expect(states()).toEqual(['false', 'true']);
    fireEvent.click(button('Numbered list (whole box)'));
    expect(first<'text'>().html).toBe('<p>Hash tables</p>');
    expect(states()).toEqual(['false', 'false']);
  });

  it('CLI-TC113: in an open text box, Bold and the list button style only the selected text', () => {
    const editor = new Editor({ element: null, extensions: TEXT_EXTENSIONS, content: '<p>Hash tables</p>' });
    editor.commands.setTextSelection({ from: 1, to: 5 });
    useEditor.setState({ textEditor: editor });
    try {
      render(<ElementBar />);
      expect(screen.getByText('Selected text')).toBeTruthy();
      fireEvent.click(button('Bold'));
      expect(editor.getHTML()).toBe('<p><strong>Hash</strong> tables</p>');
      expect(pressed('Bold')).toBe('true');
      expect(first<'text'>().weight).toBe(400); // the box weight is left alone
      fireEvent.click(button('Bulleted list'));
      expect(editor.getHTML()).toBe('<ul><li><p><strong>Hash</strong> tables</p></li></ul>');
    } finally {
      useEditor.setState({ textEditor: null });
      editor.destroy();
    }
  });
});

describe('shape and background colour', () => {
  it('CLI-TC114: a shape takes a fill, a border colour that gives it a visible width, a border width and corners', () => {
    s().addElement(makeShape('rect', 1250));
    render(<ElementBar />);
    type('Fill colour', '#0b7a4b');
    expect(first<'shape'>().fill).toBe('#0b7a4b');
    expect(first<'shape'>().strokeWidth).toBe(0);
    type('Border colour', '#1e2a78');
    expect(first<'shape'>()).toMatchObject({ stroke: '#1e2a78', strokeWidth: 4 });
    type('Border', '12');
    type('Border colour', '#b91c1c');
    expect(first<'shape'>()).toMatchObject({ stroke: '#b91c1c', strokeWidth: 12 }); // a chosen width is kept
    type('Corner', '40');
    expect(first<'shape'>().radius).toBe(40);
    expect(valid()).toBe(true);
    cleanup();
    s().load(emptyDeck());
    s().addElement(makeShape('ellipse', 1250));
    render(<ElementBar />);
    expect(screen.queryByLabelText('Corner')).toBeNull(); // only a rectangle has corners
  });

  it('CLI-TC115: the Background panel sets a swatch, custom colour or gradient on the active slide only', () => {
    s().load({ ...emptyDeck(), slides: [emptyDeck().slides[0], emptyDeck().slides[0]] });
    s().setActiveSlide(1);
    const other = s().deck.slides[0].background;
    render(<PanelBody id="background" details={details} />);
    fireEvent.click(button('Background #15171c'));
    expect(slide().background).toEqual({ kind: 'color', color: '#15171c' });
    expect(pressed('Background #15171c')).toBe('true');
    fireEvent.change(screen.getByLabelText(/Custom background colour/), { target: { value: '#c2410c' } });
    expect(slide().background).toEqual({ kind: 'color', color: '#c2410c' });
    expect(pressed('Background #15171c')).toBe('false');
    expect(pressed('Gradient 1')).toBe('false');
    fireEvent.click(button('Gradient 1'));
    expect(slide().background).toEqual({ kind: 'gradient', from: '#2b37e3', to: '#8a93ff', angle: 135 });
    expect(pressed('Gradient 1')).toBe('true');
    expect(pressed('Gradient 2')).toBe('false');
    expect(s().deck.slides[0].background).toBe(other);
    expect(valid()).toBe(true);
    s().undo();
    expect(slide().background).toEqual({ kind: 'color', color: '#c2410c' });
  });
});

describe('image insertion', () => {
  it('CLI-TC116: an uploaded file is posted and placed on the slide, and a past upload can be placed again', async () => {
    const fetch = vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/assets/images' && init?.method === 'POST') return json({ asset: upload }, 201);
      if (url === '/api/assets/images') return json({ assets: [past], nextCursor: null });
      return json({}, 404);
    });
    vi.stubGlobal('fetch', fetch);
    const onAdd = vi.fn();
    render(<UploadsPanel onAdd={onAdd} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Add your upload, 1 of 1' }));
    expect(first<'image'>().source).toEqual({ kind: 'upload', assetId: 4 });
    expect(s().assets['4']).toBe('/api/assets/4/file');
    s().load(emptyDeck());
    onAdd.mockClear();
    pick(png);
    await waitFor(() => expect(slide().elements).toHaveLength(1));
    expect(first<'image'>()).toMatchObject({ type: 'image', source: { kind: 'upload', assetId: 9 } });
    expect(first<'image'>().w / first<'image'>().h).toBeCloseTo(800 / 600, 2);
    expect(s().assets['9']).toBe('/api/assets/9/file');
    expect(onAdd).toHaveBeenCalledOnce();
    const body = fetch.mock.calls.find(([, init]) => init?.method === 'POST')![1]!.body as FormData;
    expect((body.get('file') as File).name).toBe('diagram.png');
    fireEvent.click(button('Add your upload, 1 of 2'));
    expect(slide().elements.map((e) => e.type === 'image' && e.source)).toEqual([
      { kind: 'upload', assetId: 9 },
      { kind: 'upload', assetId: 9 },
    ]);
    expect(valid()).toBe(true);
  });

  it('CLI-TC117: a refused or oversized file adds nothing, and a full slide says so', async () => {
    const fetch = vi.fn((_url: string, init?: RequestInit) =>
      init?.method === 'POST'
        ? json({ error: 'Not a valid image' }, 400)
        : json({ assets: [upload], nextCursor: null }),
    );
    vi.stubGlobal('fetch', fetch);
    render(<UploadsPanel />);
    const old = await screen.findByRole('button', { name: 'Add your upload, 1 of 1' });
    pick(png);
    expect((await screen.findByRole('alert')).textContent).toBe('diagram.png was not added. Not a valid image');
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.png', { type: 'image/png' });
    pick(big);
    await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('at most 5 MB'));
    expect(fetch.mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(1); // the big file is never sent
    expect(slide().elements).toHaveLength(0);
    for (let n = 0; n < LIMITS.imagesPerSlide; n++) {
      s().addElement(makeImage(1250, { kind: 'upload', assetId: 9 }, 800, 600));
    }
    fireEvent.click(old);
    expect(screen.getByRole('alert').textContent).toContain(`at most ${LIMITS.imagesPerSlide} images`);
    expect(slide().elements).toHaveLength(LIMITS.imagesPerSlide);
  });

  it('CLI-TC118: a searched Unsplash photo is placed with its credit and the use is reported', async () => {
    const photo = {
      photoId: 'abc123',
      url: 'https://images.unsplash.com/photo-1',
      thumbUrl: 'https://images.unsplash.com/photo-1?w=200',
      width: 1200,
      height: 800,
      alt: 'A server rack',
      authorName: 'Sam Lee',
      authorUrl: 'https://unsplash.com/@samlee',
    };
    const fetch = vi.fn((url: string, _init?: RequestInit) =>
      url.startsWith('/api/unsplash/search') ? json({ results: [photo], totalPages: 1 }) : json({}),
    );
    vi.stubGlobal('fetch', fetch);
    render(<PhotosPanel />);
    type('Search free photos', 'server');
    fireEvent.submit(screen.getByRole('search'));
    fireEvent.click(await screen.findByRole('button', { name: 'Add photo: A server rack' }));
    expect(first<'image'>()).toMatchObject({
      alt: 'A server rack',
      source: {
        kind: 'unsplash',
        photoId: 'abc123',
        url: photo.url,
        authorName: 'Sam Lee',
        authorUrl: photo.authorUrl,
      },
    });
    const report = fetch.mock.calls.find(([url]) => url === '/api/unsplash/abc123/download');
    expect(report?.[1]?.method).toBe('POST');
    expect(valid()).toBe(true);
  });
});

describe('code block toolbar', () => {
  it('CLI-TC122: a code block offers no language picker and keeps its stored language', () => {
    s().addElement(makeCode(1250));
    render(<ElementBar />);
    expect(screen.queryByLabelText('Code language')).toBeNull();
    fireEvent.click(button('Light code theme'));
    expect(first<'code'>()).toMatchObject({ language: 'sql', theme: 'light' });
    expect(valid()).toBe(true);
  });

  it('CLI-TC128: photo search says "Not configured in this build" for the no-key 503, not for a busy one', async () => {
    let body = { error: 'Unsplash is not configured' };
    vi.stubGlobal(
      'fetch',
      vi.fn(() => json(body, 503)),
    );
    render(<PhotosPanel />);
    type('Search free photos', 'server');
    fireEvent.submit(screen.getByRole('search'));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Not configured in this build'));
    body = { error: 'Unsplash is busy. Try again later' };
    fireEvent.submit(screen.getByRole('search'));
    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('Photo search is not available right now.'));
  });
});
