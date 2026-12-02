import {
  type Aspect,
  boardHeight,
  type CodeLang,
  type Deck,
  type El,
  escapeHtml,
  type Fill,
  type SlideElement,
  THEMES,
  type Theme,
  type ThemeId,
} from '@notalah/shared';

/** Building blocks for the seeded decks (#186): positions are board units, 1000 wide, height from the aspect. */

/** The seed's own artwork in `assets/`, uploaded for the note's author when seeding. */
export type ImageName =
  | 'cover'
  | 'er-diagram'
  | 'btree-index'
  | 'paging'
  | 'handshake'
  | 'subnet'
  | 'scrum-cycle'
  | 'test-pyramid'
  | 'threads'
  | 'join-tables'
  | 'transfer'
  | 'cpu-queue'
  | 'persona'
  | 'kanban'
  | 'risk-trend'
  | 'answer-sheet';
export type AssetIds = (name: ImageName) => number;

type WithoutId<T> = T extends unknown ? Omit<T, 'id'> : never;
type Part =
  | WithoutId<Exclude<SlideElement, { type: 'image' }>>
  | (Omit<El<'image'>, 'id' | 'source'> & { image: ImageName });
export interface SlideSpec {
  /** Defaults to the theme's background. */
  bg?: Fill | { cover: ImageName; overlay: string };
  notes?: string;
  parts: Part[];
}

const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h, rotation: 0, opacity: 1, locked: false });

/** Gives a note its own background: every slide without one gets it. */
export const tinted = (bg: NonNullable<SlideSpec['bg']>, slides: SlideSpec[]): SlideSpec[] =>
  slides.map((slide) => ({ bg, ...slide }));
export const gradient = (from: string, to: string, angle = 135): Fill => ({ kind: 'gradient', from, to, angle });
export const solid = (color: string): Fill => ({ kind: 'color', color });

export const b = (s: string) => `<strong>${s}</strong>`;
export const i = (s: string) => `<em>${s}</em>`;
export const u = (s: string) => `<u>${s}</u>`;
export const s = (text: string) => `<s>${text}</s>`;
export const c = (color: string, text: string) => `<span style="color: ${color}">${text}</span>`;
export const mono = (text: string) => `<code>${escapeHtml(text)}</code>`;
const items = (list: string[]) => list.map((x) => `<li><p>${x}</p></li>`).join('');
/** Items are HTML (use the mark helpers above). */
export const ul = (...list: string[]) => `<ul>${items(list)}</ul>`;
export const ol = (...list: string[]) => `<ol>${items(list)}</ol>`;
export const p = (html: string) => `<p>${html}</p>`;
export const quote = (html: string) => `<blockquote><p>${html}</p></blockquote>`;

type TextProps = Partial<Omit<El<'text'>, 'id' | 'type' | 'html' | 'x' | 'y' | 'w' | 'h'>>;

/** The element builders in one theme's fonts and colours. */
export function kit(id: ThemeId, aspect: Aspect) {
  const theme: Theme = THEMES[id];
  const wide = aspect === '16:9';
  const H = boardHeight(aspect);
  const m = wide ? 50 : 70;

  const text = (html: string, x: number, y: number, w: number, h: number, size: number, more: TextProps = {}) => ({
    ...box(x, y, w, h),
    type: 'text' as const,
    html,
    font: size >= 40 ? theme.headingFont : theme.bodyFont,
    size,
    weight: (size >= 40 ? 700 : 400) as 400 | 600 | 700,
    color: size >= 40 ? theme.heading : theme.text,
    align: 'left' as const,
    lineHeight: 1.35,
    letterSpacing: 0,
    padding: 0,
    ...more,
  });
  const shape = (
    kind: El<'shape'>['shape'],
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string | null,
    more: Partial<Pick<El<'shape'>, 'stroke' | 'strokeWidth' | 'radius' | 'rotation' | 'opacity'>> = {},
  ) => ({
    ...box(x, y, w, h),
    type: 'shape' as const,
    shape: kind,
    fill,
    stroke: null,
    strokeWidth: 0,
    radius: 0,
    ...more,
  });

  return {
    theme,
    H,
    m,
    W: 1000 - 2 * m,
    text,
    shape,
    /** The slide title with a short accent bar under it. */
    title: (t: string, more: TextProps = {}) => [
      text(p(escapeHtml(t)), m, wide ? 32 : 70, 1000 - 2 * m, wide ? 56 : 80, wide ? 40 : 52, more),
      shape('rect', more.align === 'center' ? 450 : m, wide ? 96 : 164, 100, 8, theme.accent, { radius: 4 }),
    ],
    /** A rounded panel holding text. */
    card: (
      html: string,
      x: number,
      y: number,
      w: number,
      h: number,
      fill: string,
      size: number,
      more: TextProps = {},
    ) => [shape('rect', x, y, w, h, fill, { radius: 18 }), text(html, x + 20, y + 16, w - 40, h - 32, size, more)],
    line: (x: number, y: number, w: number, more: Partial<Omit<El<'line'>, 'id' | 'type' | 'x' | 'y' | 'w'>> = {}) => ({
      ...box(x, y, w, 24),
      type: 'line' as const,
      stroke: theme.accent,
      strokeWidth: 5,
      dash: 'solid' as const,
      startCap: 'none' as const,
      endCap: 'arrow' as const,
      ...more,
    }),
    /** The bundled artwork is 4:3, so keep h = w * 0.75. */
    image: (image: ImageName, x: number, y: number, w: number, alt: string) => ({
      ...box(x, y, w, w * 0.75),
      type: 'image' as const,
      image,
      alt,
      crop: { x: 0, y: 0, w: 1, h: 1 },
      flipX: false,
      flipY: false,
      radius: 18,
    }),
    code: (code: string, language: CodeLang, x: number, y: number, w: number, h: number, size = 22) => ({
      ...box(x, y, w, h),
      type: 'code' as const,
      code,
      language,
      theme: theme.code,
      size,
    }),
    table: (cells: string[][], x: number, y: number, w: number, h: number, size = 22) => ({
      ...box(x, y, w, h),
      type: 'table' as const,
      cells,
      font: theme.bodyFont,
      size,
      color: theme.text,
      borderColor: theme.muted,
      headerRow: true,
    }),
  };
}

export function buildDeck(aspect: Aspect, theme: ThemeId, slides: SlideSpec[], assetId: AssetIds): Deck {
  const upload = (name: ImageName) => ({ kind: 'upload' as const, assetId: assetId(name) });
  return {
    aspect,
    theme,
    music: null,
    slides: slides.map((slide, si) => {
      const bg = slide.bg ?? THEMES[theme].background;
      return {
        background: 'cover' in bg ? { kind: 'image' as const, image: upload(bg.cover), overlay: bg.overlay } : bg,
        notes: slide.notes ?? '',
        elements: slide.parts.map((part, pi): SlideElement => {
          const id = `slide${si + 1}-element${pi + 1}`;
          if (part.type !== 'image') return { id, ...part };
          const { image, ...rest } = part;
          return { id, ...rest, source: upload(image) };
        }),
      };
    }),
  };
}
