import { type Aspect, escapeHtml, type FontId } from '@notalah/shared';
import { gradient, type ImageName, kit, p, type SlideSpec } from './slides';

/**
 * Opening slides in eight looks times eight palettes (#211, ADR 0120), so feed neighbours differ. Text positions follow
 * the board height, so every look works in 16:9 and 4:5.
 */

const PALETTES = [
  { deep: '#1e2a78', mid: '#4f46e5', tint: '#e0e7ff', pop: '#fbbf24' },
  { deep: '#064e3b', mid: '#0f766e', tint: '#d1fae5', pop: '#a3e635' },
  { deep: '#7c2d12', mid: '#c2410c', tint: '#ffedd5', pop: '#fde047' },
  { deep: '#831843', mid: '#be185d', tint: '#fce7f3', pop: '#f9a8d4' },
  { deep: '#0c4a6e', mid: '#0369a1', tint: '#e0f2fe', pop: '#5eead4' },
  { deep: '#4c1d95', mid: '#7c3aed', tint: '#ede9fe', pop: '#fdba74' },
  { deep: '#111827', mid: '#374151', tint: '#fef3c7', pop: '#f59e0b' },
  { deep: '#7f1d1d', mid: '#b91c1c', tint: '#fee2e2', pop: '#fcd34d' },
] as const;

export const COVER_LOOKS = 8;
export const COVER_PALETTES = PALETTES.length;

export interface CoverText {
  title: string;
  /** Short upper line, such as the module name. */
  kicker: string;
  /** Three short labels for the diagram looks. */
  steps?: [string, string, string];
  /** Turns the background, so two notes with the same look and palette still differ. */
  tilt?: number;
  /** Shown by the split look instead of its target drawing. */
  image?: { name: ImageName; alt: string };
}

const WHITE = '#ffffff';
const INK = '#111827';

export function cover(look: number, palette: number, aspect: Aspect, t: CoverText): SlideSpec {
  const k = kit('plain', aspect);
  const c = PALETTES[palette % PALETTES.length];
  const H = k.H;
  const tall = aspect === '4:5';
  const n = look % COVER_LOOKS;
  // The angle differs per look and the colours per palette, so no two (look, palette) pairs share a background.
  const bg = (from: string, to: string) => gradient(from, to, 100 + n * 20 + (t.tilt ?? 0));
  const steps = t.steps ?? ['Idea', 'Example', 'Exam tip'];
  const kicker = escapeHtml(t.kicker.toUpperCase());
  const line = (
    html: string,
    x: number,
    y: number,
    w: number,
    h: number,
    size: number,
    color: string,
    font: FontId = 'source-sans-3',
    more: Parameters<typeof k.text>[6] = {},
  ) => k.text(html, x, y, w, h, size, { color, font, ...more });
  const title = (
    x: number,
    y: number,
    w: number,
    h: number,
    size: number,
    color: string,
    font: FontId,
    more: Parameters<typeof k.text>[6] = {},
  ) => line(p(escapeHtml(t.title)), x, y, w, h, size, color, font, { weight: 700, lineHeight: 1.15, ...more });
  const label = (text: string, x: number, y: number, w: number, color: string, size = 22) =>
    line(p(escapeHtml(text)), x, y, w, size * 1.4, size, color, 'source-sans-3', { align: 'center', weight: 700 });
  /** A straight connector from one point to another. */
  const link = (x1: number, y1: number, x2: number, y2: number, stroke: string) => {
    const length = Math.hypot(x2 - x1, y2 - y1);
    return k.line((x1 + x2 - length) / 2, (y1 + y2) / 2 - 12, length, {
      rotation: (Math.round((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI) + 360) % 360,
      stroke,
    });
  };

  const looks: (() => SlideSpec)[] = [
    // Aurora: a deep gradient with soft circles.
    () => ({
      bg: bg(c.deep, c.mid),
      parts: [
        k.shape('ellipse', 690, -90, 380, 380, c.pop, { opacity: 0.3 }),
        k.shape('ellipse', 590, H - 200, 260, 260, WHITE, { opacity: 0.1 }),
        line(p(kicker), 60, H * 0.18, 700, 36, 22, c.pop, 'montserrat', { letterSpacing: 4, weight: 700 }),
        title(60, H * 0.28, 760, 220, 58, WHITE, 'montserrat'),
        k.shape('rect', 60, H * 0.72, 160, 10, c.pop, { radius: 5 }),
        line(p(escapeHtml(steps.join('  ·  '))), 60, H * 0.79, 860, 40, 24, WHITE),
      ],
    }),
    // Paper: a serif page with a colour spine.
    () => ({
      bg: bg('#fffdf7', c.tint),
      parts: [
        k.shape('rect', 0, 0, 230, H, c.deep),
        line(p(escapeHtml(t.title.slice(0, 1))), 20, H * 0.3, 190, 200, 150, c.pop, 'lora', { align: 'center' }),
        line(p(kicker), 290, H * 0.16, 660, 36, 20, c.mid, 'jetbrains-mono', { weight: 700 }),
        title(290, H * 0.27, 650, 230, 54, INK, 'lora'),
        k.shape('rect', 290, H * 0.72, 650, 3, c.mid),
        line(p(`<em>${escapeHtml(steps.join(', then '))}</em>`), 290, H * 0.76, 650, 80, 24, c.deep, 'lora'),
      ],
    }),
    // Flow: three boxes joined by arrows.
    () => ({
      bg: bg(c.deep, '#0b1020'),
      parts: [
        line(p(kicker), 60, 40, 880, 34, 20, c.pop, 'jetbrains-mono', { weight: 700 }),
        title(60, 86, 880, 140, 46, WHITE, 'montserrat'),
        ...steps.flatMap((step, i) => {
          const [x, y] = tall ? [250, 420 + i * 260] : [60 + i * 320, 330];
          const [w, h] = tall ? [500, 150] : [240, 130];
          return [
            k.shape('rect', x, y, w, h, i === 1 ? c.pop : WHITE, { radius: 20 }),
            label(step, x + 8, y + h / 2 - 17, w - 16, INK, tall ? 34 : 24),
            ...(i < 2
              ? [tall ? link(500, y + 160, 500, y + 250, c.pop) : link(x + 248, 395, x + 312, 395, c.pop)]
              : []),
          ];
        }),
      ],
    }),
    // Mind map: a hub with three branches.
    () => {
      const hub = { x: 500, y: tall ? 640 : 335 };
      const leaves = tall
        ? [
            [250, 440],
            [750, 440],
            [500, 1040],
          ]
        : [
            [160, 290],
            [840, 290],
            [500, 500],
          ];
      return {
        bg: bg(c.tint, WHITE),
        parts: [
          title(60, 36, 880, 130, 44, c.deep, 'merriweather', { align: 'center' }),
          ...leaves.map(([x, y]) => ({ ...link(hub.x, hub.y, x, y, c.mid), endCap: 'none' as const })),
          k.shape('ellipse', hub.x - 130, hub.y - 80, 260, 160, c.deep),
          { ...label(t.kicker, hub.x - 105, hub.y - 26, 210, WHITE, 18), h: 56, lineHeight: 1.2 },
          ...leaves.flatMap(([x, y], i) => [
            k.shape('rect', x - 120, y - 40, 240, 80, c.pop, { radius: 40 }),
            label(steps[i], x - 112, y - 17, 224, INK),
          ]),
        ],
      };
    },
    // Poster: a loud colour with big shapes.
    () => ({
      bg: bg(c.pop, c.tint),
      parts: [
        k.shape('triangle', 700, H * 0.08, 250, 220, c.deep),
        k.shape('ellipse', 800, H * 0.48, 150, 150, c.mid),
        k.shape('diamond', 650, H * 0.62, 140, 140, WHITE),
        k.shape('rect', 60, H * 0.12, 360, 56, c.deep, { radius: 8, rotation: 357 }),
        line(p(kicker), 70, H * 0.12 + 12, 340, 34, 18, WHITE, 'montserrat', {
          weight: 700,
          align: 'center',
          rotation: 357,
        }),
        title(60, H * 0.33, 580, 260, 56, INK, 'montserrat'),
        k.shape('arrow', 60, H * 0.82, 180, 60, c.deep),
        line(p(escapeHtml(steps[0])), 260, H * 0.82 + 12, 380, 36, 24, INK, 'atkinson', { weight: 700 }),
      ],
    }),
    // Split: words on the left, a picture or target on the right.
    () => ({
      bg: bg(c.tint, '#fffdf7'),
      parts: [
        k.shape('rect', 520, 0, 480, H, c.deep),
        line(p(kicker), 50, H * 0.2, 430, 60, 20, c.mid, 'atkinson', { weight: 700 }),
        title(50, H * 0.33, 440, 260, 46, c.deep, 'atkinson'),
        k.shape('rect', 50, H * 0.8, 120, 12, c.pop, { radius: 6 }),
        ...(t.image
          ? [k.image(t.image.name, 545, H / 2 - 161, 430, t.image.alt)]
          : [
              ...[340, 230, 120].map((d, i) =>
                k.shape('ellipse', 760 - d / 2, H / 2 - d / 2, d, d, [c.mid, c.tint, c.pop][i]),
              ),
              link(560, H / 2 + 200, 750, H / 2 + 10, WHITE),
            ]),
      ],
    }),
    // Terminal: a window with a code block.
    () => ({
      bg: bg('#0b1020', c.deep),
      parts: [
        k.shape('rect', 50, 40, 900, H - 80, '#111827', { radius: 18, stroke: c.mid, strokeWidth: 3 }),
        ...['#f87171', '#fbbf24', '#34d399'].map((dot, i) => k.shape('ellipse', 80 + i * 34, 66, 20, 20, dot)),
        title(90, H * 0.22, 820, 150, 44, c.pop, 'jetbrains-mono'),
        {
          ...k.code(
            `// ${t.kicker}\nconst plan = [\n  '${steps.join("',\n  '")}',\n];`,
            'javascript',
            90,
            tall ? H * 0.52 : H * 0.49,
            820,
            tall ? H * 0.36 : H * 0.42,
            tall ? 34 : 22,
          ),
          theme: 'dark' as const,
        },
      ],
    }),
    // Timeline: three milestones on a line.
    () => {
      const y = H * 0.68;
      return {
        bg: bg(WHITE, c.tint),
        parts: [
          k.shape('rect', 0, 0, 1000, 18, c.mid),
          line(p(kicker), 60, H * 0.14, 880, 34, 20, c.mid, 'montserrat', {
            align: 'center',
            letterSpacing: 3,
            weight: 700,
          }),
          title(80, H * 0.23, 840, 180, 50, INK, 'merriweather', { align: 'center' }),
          k.line(100, y - 12, 800, { stroke: c.deep, strokeWidth: 8 }),
          ...steps.flatMap((step, i) => {
            const x = 200 + i * 300;
            return [
              k.shape(i === 1 ? 'diamond' : 'ellipse', x - 35, y - 35, 70, 70, [c.mid, c.pop, c.deep][i]),
              label(step, x - 140, y + 55, 280, c.deep),
            ];
          }),
        ],
      };
    },
  ];
  return looks[n]();
}
