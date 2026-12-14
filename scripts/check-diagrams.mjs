// Readability check for rendered diagrams: labels missing from the PNG (Chrome drops tiles of huge screenshots), labels overlapping a foreign shape or edge, labels clipped by the viewBox,
// and text that would print under 8 pt when the diagram fills the report's 150 mm x 210 mm text area.
// Usage: node scripts/check-diagrams.mjs [--waivers file.json] [svg|dir ...]   (default docs/chapter4/diagrams/svg)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';

const diagrams = path.resolve(import.meta.dirname, '../docs/chapter4/diagrams');
const MIN_PT = 8;

// Text area in mm of the report's portrait page and of a landscape one; a split part may go on either.
const PORTRAIT = [150, 210];
const LANDSCAPE = [247, 160];

export function printedPt(px, width, height, [across, down] = PORTRAIT) {
  return (px * Math.min(across / width, down / height) * 72) / 25.4;
}

export async function checkSvg(page, svg, part = false, png) {
  await page.setContent(`<body style="margin:0">${svg}</body>`);
  const { width, height, fontPx, problems, rects } = await page.evaluate(inspect);
  if (png) {
    const blank = await page.evaluate(blankLabels, { data: png.toString('base64'), rects, width });
    if (blank.length) problems.push(`${blank.length} labels are blank in the PNG, such as "${blank[0]}"`);
  }
  const pt = Math.max(...(part ? [PORTRAIT, LANDSCAPE] : [PORTRAIT]).map((a) => printedPt(fontPx, width, height, a)));
  if (pt < MIN_PT) problems.push(`font prints at ${pt.toFixed(1)} pt (${width}x${height})`);
  return problems;
}

/* global document, getComputedStyle, NodeFilter, DOMPoint, createImageBitmap, OffscreenCanvas, fetch */
// A label has ink where its pixels differ in brightness; a dropped tile is flat.
async function blankLabels({ data, rects, width }) {
  const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
  const scale = image.width / width;
  return rects
    .filter((r) => {
      const w = Math.max(1, Math.floor((r.right - r.left) * scale));
      const h = Math.max(1, Math.floor((r.bottom - r.top) * scale));
      const context = new OffscreenCanvas(w, h).getContext('2d');
      context.drawImage(image, r.left * scale, r.top * scale, w, h, 0, 0, w, h);
      const pixels = context.getImageData(0, 0, w, h).data;
      let low = 255;
      let high = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const light = pixels[i + 3] ? pixels[i + 1] : 255;
        low = Math.min(low, light);
        high = Math.max(high, light);
      }
      return high - low < 40;
    })
    .map((r) => r.text);
}

function inspect() {
  const svg = document.querySelector('svg');
  const view = svg.viewBox.baseVal;
  const width = Math.ceil(view.width);
  const height = Math.ceil(view.height);
  // One screen px per viewBox unit.
  svg.setAttribute('width', view.width);
  svg.setAttribute('height', view.height);
  svg.style.maxWidth = 'none';
  const frame = svg.getBoundingClientRect();

  const textRect = (el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const rects = [];
    let px = Infinity;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim() || node.parentElement.closest('style')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      rects.push(...range.getClientRects());
      px = Math.min(px, parseFloat(getComputedStyle(node.parentElement).fontSize));
    }
    if (!rects.length) return null;
    return {
      el,
      px,
      text: el.textContent.trim().slice(0, 60),
      left: Math.min(...rects.map((r) => r.left)),
      right: Math.max(...rects.map((r) => r.right)),
      top: Math.min(...rects.map((r) => r.top)),
      bottom: Math.max(...rects.map((r) => r.bottom)),
    };
  };
  const labels = [...svg.querySelectorAll('foreignObject, text:not(.sequenceNumber)')].map(textRect).filter(Boolean);
  const edges = [
    ...svg.querySelectorAll('.flowchart-link, .relation, .relationshipLine, .messageLine0, .messageLine1, .loopLine'),
  ];
  const shapes = [...svg.querySelectorAll('rect, circle, ellipse, polygon, path')].filter(
    (s) => !s.closest('marker, defs, foreignObject') && !edges.includes(s) && s.getBoundingClientRect().width > 2,
  );

  const toLocal = (el, x, y) => new DOMPoint(x, y).matrixTransform(el.getScreenCTM().inverse());
  const samples = (l) => {
    const points = [];
    for (let i = 0; i <= 4; i++)
      for (let j = 0; j <= 2; j++)
        points.push([l.left + 1 + ((l.right - l.left - 2) * i) / 4, l.top + 2 + ((l.bottom - l.top - 4) * j) / 2]);
    return points;
  };
  const edgePoints = edges.map((e) => {
    const length = e.getTotalLength();
    const points = [];
    for (let at = 0; at <= length; at += 3) {
      const p = e.getPointAtLength(at).matrixTransform(e.getScreenCTM());
      points.push([p.x, p.y]);
    }
    return { id: e.getAttribute('data-id'), points };
  });

  const problems = labels.length ? [] : ['no labels found'];
  for (const l of labels) {
    if (l.left < frame.left - 1 || l.right > frame.right + 1 || l.top < frame.top - 1 || l.bottom > frame.bottom + 1)
      problems.push(`clipped by the viewBox: "${l.text}"`);
    const box = l.el.tagName === 'foreignObject' && l.el.getBoundingClientRect();
    if (box && (l.right > box.right + 2 || l.bottom > box.bottom + 2 || l.left < box.left - 2))
      problems.push(`cut off by its box: "${l.text}"`);
    const onLabel = labels.some(
      (m) =>
        m !== l &&
        Math.min(l.right, m.right) - Math.max(l.left, m.left) > 2 &&
        Math.min(l.bottom, m.bottom) - Math.max(l.top, m.top) > 3,
    );
    if (onLabel) problems.push(`overlaps a label: "${l.text}"`);
    const owner =
      l.el.closest('g.node, g.edgeLabel, g.cluster, g.edgeTerminals') ??
      (l.el.parentElement === svg ? null : l.el.parentElement);
    const onShape = shapes.some((s) => {
      if (owner?.contains(s)) return false;
      const box = s.getBoundingClientRect();
      if (box.right <= l.left || box.left >= l.right || box.bottom <= l.top || box.top >= l.bottom) return false;
      const inside = samples(l).filter(([x, y]) => s.isPointInFill(toLocal(s, x, y))).length;
      // Fully inside is a container (swimlane, note), unless it is another node.
      return inside > 0 && (inside < 15 || Boolean(s.closest('g.node')));
    });
    if (onShape) problems.push(`overlaps a shape: "${l.text}"`);
    const own = l.el.closest('[data-id]')?.getAttribute('data-id');
    const onEdge = edgePoints.some(
      (e) =>
        !(own && e.id === own) &&
        e.points.some(([x, y]) => x > l.left + 2 && x < l.right - 2 && y > l.top + 3 && y < l.bottom - 3),
    );
    if (onEdge) problems.push(`overlaps an edge: "${l.text}"`);
  }
  const rects = labels.map(({ text, left, right, top, bottom }) => ({
    text,
    left: left - frame.left,
    right: right - frame.left,
    top: top - frame.top,
    bottom: bottom - frame.top,
  }));
  return { width, height, fontPx: Math.min(...labels.map((l) => l.px)), problems, rects };
}

async function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { waivers: { type: 'string' } } });
  const inputs = positionals.length ? positionals : [path.join(diagrams, 'svg')];
  const waiverFile = values.waivers ?? path.join(diagrams, 'waivers.json');
  // { "<diagram name, or * for the rest>": { "match": "<regex over problem text>", "reason": "..." } }
  const waivers = existsSync(waiverFile) ? JSON.parse(readFileSync(waiverFile, 'utf8')) : {};
  const files = inputs.flatMap((p) =>
    statSync(p).isDirectory()
      ? readdirSync(p)
          .filter((f) => f.endsWith('.svg'))
          .map((f) => path.join(p, f))
      : [p],
  );
  const counts = { clean: 0, waived: 0, failed: 0 };
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    for (const file of files) {
      const name = path.basename(file, '.svg');
      // A part exists to be legible, so the catch-all waiver does not cover it.
      const part = /_part\d/.test(name);
      // The render writes the PNG beside the SVG, or to ../png for Chapter 4's own folders.
      const png = [path.dirname(file), path.join(path.dirname(file), '../png')]
        .map((dir) => path.join(dir, `${name}.png`))
        .find((candidate) => existsSync(candidate));
      const problems = await checkSvg(page, readFileSync(file, 'utf8'), part, png && readFileSync(png));
      const waiver = waivers[name] ?? (part ? undefined : waivers['*']);
      const open = waiver ? problems.filter((p) => !new RegExp(waiver.match).test(p)) : problems;
      counts[open.length ? 'failed' : problems.length ? 'waived' : 'clean']++;
      for (const p of open) console.log(`FAIL ${name}: ${p}`);
      if (problems.length && !open.length) console.log(`waived ${name}: ${waiver.reason}`);
    }
  } finally {
    await browser.close();
  }
  console.log(`${files.length} diagrams:`, counts);
  if (counts.failed || !files.length) process.exitCode = 1;
}

if (import.meta.main) await main();
