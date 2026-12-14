// Renders every ```mermaid block to SVG and 2x PNG with orthogonal edges (ELK, else step curve, else unchanged).
// Usage: node scripts/render-diagrams.mjs [--out dir] [--svg dir] [--names a,b] file.md|dir ...
// With no files: docs/chapter4/diagrams/src into ../png and ../svg.
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';

const root = path.resolve(import.meta.dirname, '..');
const diagrams = path.join(root, 'docs/chapter4/diagrams');

// Compact spacing and a larger font, so text stays readable once the diagram is shrunk onto the report page.
const FLOWCHART = { nodeSpacing: 20, rankSpacing: 25, padding: 8, wrappingWidth: 220 };
const BASE = {
  startOnLoad: false,
  theme: 'neutral',
  // Mermaid 12 defaults to the rounded 'neo' look.
  look: 'classic',
  securityLevel: 'loose',
  themeVariables: { fontSize: '22px' },
  flowchart: FLOWCHART,
  er: { nodeSpacing: 25, rankSpacing: 20, diagramPadding: 4 },
  class: { nodeSpacing: 25, rankSpacing: 45, diagramPadding: 8 },
  // No wrap: mermaid sizes wrapped messages too small, so they run into the arrows.
  sequence: {
    wrap: false,
    actorMargin: 25,
    boxMargin: 12,
    width: 220,
    messageMargin: 30,
    diagramMarginX: 5,
    diagramMarginY: 5,
    mirrorActors: false,
  },
};
// Sequence diagrams are already orthogonal, so only these types get a config.
const ORTHOGONAL = /^\s*(flowchart|graph|classDiagram|erDiagram|stateDiagram)/;
// Mermaid 12 bundles ELK, whose routes are orthogonal; its default for these types, named here so it stays so.
// Longest side of a PNG in px: above this, headless Chrome silently leaves tiles of the screenshot blank.
const MAX_PNG = 8000;

const ATTEMPTS = [
  ['elk', { layout: 'elk', flowchart: { ...FLOWCHART, curve: 'linear' } }],
  ['step', { layout: 'dagre', flowchart: { ...FLOWCHART, curve: 'step' } }],
  ['unchanged', { layout: 'dagre' }],
];

// The names Chapter 4's markdown already links.
const ALIASES = { '01_use_case': 'use_case', '02_class': 'class', '10_erd': 'erd' };

export function blocksOf(markdown) {
  return [...markdown.matchAll(/```mermaid\r?\n([\s\S]*?)```/g)].map((m) => m[1]);
}

// One block per group of a diagram too big to read whole: the group's boxes in full, plus each link on the side of
// its child (the arrow's tail for class dependencies), so every link is drawn once and other boxes are bare names.
export function partsOf(code, groups) {
  const [header] = code.trim().split('\n');
  const bodies = new Map([...code.matchAll(/^ {2}(?:class )?(\w+) \{\r?\n[\s\S]*?^ {2}\}/gm)].map((m) => [m[1], m[0]]));
  const links = [...code.matchAll(/^ {2}(\w+)(?: "[^"]*")? (\S+) (?:"[^"]*" )?(\w+)(?: :.*)?$/gm)].map(
    ([line, from, arrow, to]) => ({ line, owner: arrow.endsWith('>') ? from : to }),
  );
  const grouped = Object.values(groups).flat();
  const missing = [...bodies.keys()].filter((name) => !grouped.includes(name));
  const unknown = grouped.filter((name) => !bodies.has(name));
  if (missing.length || unknown.length)
    throw new Error(`parts: ungrouped ${missing.join()}; unknown ${unknown.join()}`);
  return Object.entries(groups).map(([title, names]) => ({
    title,
    code: [
      header,
      '  direction LR',
      ...names.map((name) => bodies.get(name)),
      ...links.filter((l) => names.includes(l.owner)).map((l) => l.line),
    ].join('\n'),
  }));
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { out: { type: 'string' }, svg: { type: 'string' }, names: { type: 'string' } },
  });
  const inputs = positionals.length ? positionals : [path.join(diagrams, 'src')];
  const out = values.out ?? path.join(diagrams, 'png');
  const svgOut = values.svg ?? (values.out ? out : path.join(diagrams, 'svg'));
  mkdirSync(out, { recursive: true });
  mkdirSync(svgOut, { recursive: true });

  const files = inputs.flatMap((p) =>
    statSync(p).isDirectory()
      ? readdirSync(p)
          .filter((f) => f.endsWith('.md'))
          .map((f) => path.join(p, f))
      : [p],
  );
  const sources = files.flatMap((f) => {
    const blocks = blocksOf(readFileSync(f, 'utf8'));
    const base = ALIASES[path.basename(f, '.md')] ?? path.basename(f, '.md');
    return blocks.map((code, i) => ({ code, name: blocks.length > 1 ? `${base}_${i + 1}` : base }));
  });
  const parts = JSON.parse(readFileSync(path.join(diagrams, 'parts.json'), 'utf8'));
  for (const { name, code } of sources.slice()) {
    if (!parts[name]) continue;
    partsOf(code.replaceAll('\r', ''), parts[name]).forEach((part, i) => {
      const slug = part.title.toLowerCase().replace(/[^a-z]+/g, '-');
      sources.push({ code: part.code, part: true, name: `${name}_part${i + 1}_${slug}` });
    });
  }
  values.names?.split(',').forEach((name, i) => (sources[i].name = name));

  const dist = path.join(root, 'node_modules/mermaid/dist');
  const browser = await chromium.launch();
  const failed = [];
  const counts = {};
  try {
    const page = await browser.newPage({ deviceScaleFactor: 2 });
    await page.route('http://mmd.test/**', (route) => {
      const { pathname } = new URL(route.request().url());
      if (pathname.endsWith('.js'))
        return route.fulfill({ path: path.join(dist, pathname), contentType: 'text/javascript' });
      return route.fulfill({
        contentType: 'text/html',
        body: '<body style="margin:0;background:#fff"><div id="d"></div><script src="/mermaid.min.js"></script></body>',
      });
    });
    await page.goto('http://mmd.test/');

    for (const { name, code, part } of sources) {
      const attempts = ORTHOGONAL.test(code) ? ATTEMPTS : ATTEMPTS.slice(-1);
      let result;
      let error;
      for (const [mode, config] of attempts) {
        try {
          // Class members are wrapped mid-signature at the larger font, so class diagrams keep mermaid's own.
          const isClass = /^\s*classDiagram/.test(code);
          const themeVariables = isClass ? {} : BASE.themeVariables;
          // A part must reach 8 pt, so its smallest labels (cardinalities, relationship names) match its other text.
          const themeCSS = !part
            ? ''
            : isClass
              ? '.edgeTerminals * { font-size: 16px !important; }'
              : '.edgeLabel * { font-size: 22px !important; }';
          result = await page.evaluate(renderInPage, {
            code,
            config: { ...BASE, ...config, themeVariables, themeCSS },
          });
          result.mode = ORTHOGONAL.test(code) ? mode : 'as-is';
          break;
        } catch (e) {
          error = e.message.split('\n')[0];
        }
      }
      if (!result) {
        failed.push(name);
        console.log(`${name}: FAILED ${error}`);
        continue;
      }
      // The page is 2x, so the SVG is shown smaller where twice its size would pass the cap.
      const shrink = Math.min(1, MAX_PNG / (2 * Math.max(result.width, result.height)));
      const view = { width: Math.floor(result.width * shrink), height: Math.floor(result.height * shrink) };
      await page.evaluate(({ width, height }) => {
        const el = document.querySelector('#d > svg');
        el.setAttribute('width', width);
        el.setAttribute('height', height);
      }, view);
      await page.setViewportSize(view);
      await page.locator('#d > svg').screenshot({ path: path.join(out, `${name}.png`) });
      writeFileSync(path.join(svgOut, `${name}.svg`), result.svg);
      counts[result.mode] = (counts[result.mode] ?? 0) + 1;
      const note = result.diagonals ? ` (${result.diagonals} diagonal segments)` : '';
      console.log(`${name}: ${result.mode} ${result.width}x${result.height}${note}`);
    }
  } finally {
    await browser.close();
  }
  console.log(`rendered ${sources.length - failed.length}/${sources.length}`, counts);
  if (failed.length) process.exitCode = 1;
}

/* global document, mermaid, XMLSerializer */
async function renderInPage({ code, config }) {
  mermaid.initialize(config);
  const host = document.getElementById('d');
  host.innerHTML = '';
  const { svg } = await mermaid.render(`m${Date.now()}`, code);
  host.innerHTML = svg;
  const el = host.querySelector('svg');
  const view = el.viewBox.baseVal;
  const width = Math.ceil(view.width);
  const height = Math.ceil(view.height);
  el.setAttribute('width', width);
  el.setAttribute('height', height);
  el.style.maxWidth = 'none';
  // A class cardinality sits a fixed distance from its line's end, often on the next line over: take the nearest spot
  // clear of every line and other cardinality.
  const lines = [...el.querySelectorAll('path.relation')].flatMap((p) => {
    const length = p.getTotalLength();
    return Array.from({ length: Math.ceil(length / 2) }, (_, i) =>
      p.getPointAtLength(i * 2).matrixTransform(p.getScreenCTM()),
    );
  });
  const terminals = [...el.querySelectorAll('g.edgeTerminals foreignObject')];
  const offsets = [-48, -36, -24, -16, -8, 0, 8, 16, 24, 36, 48];
  const spots = offsets.flatMap((x) => offsets.map((y) => [x, y])).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  for (const terminal of terminals) {
    const text = terminal.querySelector('p, span') ?? terminal;
    const free = spots.find(([x, y]) => {
      terminal.setAttribute('transform', `translate(${x}, ${y})`);
      const box = text.getBoundingClientRect();
      // 7 px of air, so a diamond or arrowhead on the line is cleared too.
      const onLine = lines.some(
        (p) => p.x > box.left - 7 && p.x < box.right + 7 && p.y > box.top - 7 && p.y < box.bottom + 7,
      );
      const onOther = [...el.querySelectorAll('g.node, g.edgeTerminals p, g.edgeLabel p')].some((other) => {
        if (terminal.contains(other)) return false;
        const b = other.getBoundingClientRect();
        return box.left < b.right && box.right > b.left && box.top < b.bottom && box.bottom > b.top;
      });
      return !onLine && !onOther;
    });
    if (!free) terminal.removeAttribute('transform');
  }
  // Edges cross a swimlane's centred title, so it moves to the first stretch of the lane's top that no edge crosses.
  const edgePoints = [...el.querySelectorAll('path.flowchart-link')].flatMap((p) => {
    const length = p.getTotalLength();
    return Array.from({ length: Math.ceil(length / 3) }, (_, i) =>
      p.getPointAtLength(i * 3).matrixTransform(p.getScreenCTM()),
    );
  });
  for (const cluster of el.querySelectorAll('g.cluster')) {
    const label = cluster.querySelector('.cluster-label');
    const rect = cluster.querySelector('rect');
    const y = label?.transform.baseVal[0]?.matrix.f;
    if (!rect || y === undefined) continue;
    const { x, width: lane } = rect.getBBox();
    const own = label.getBBox().width;
    for (let at = x + 8; at <= x + lane - own - 8; at += 10) {
      label.setAttribute('transform', `translate(${at}, ${y})`);
      const box = label.getBoundingClientRect();
      if (!edgePoints.some((p) => p.x > box.left && p.x < box.right && p.y > box.top && p.y < box.bottom)) break;
    }
  }
  // Mermaid draws the autonumber over a self-message's last line, and stick-figure names against the first note.
  for (const line of el.querySelectorAll('path.messageLine0, path.messageLine1')) {
    if (!/^M[^A-Za-z]+C/.test(line.getAttribute('d'))) continue;
    for (let t = line.previousElementSibling; t?.matches('text.messageText'); t = t.previousElementSibling)
      t.setAttribute('y', Number(t.getAttribute('y')) - 14);
  }
  for (const t of el.querySelectorAll('text.actor-man')) t.setAttribute('transform', 'translate(0, -6)');
  // A lifeline starts under its participant's name, not through it.
  for (const name of el.querySelectorAll('text.actor')) {
    const box = name.getBoundingClientRect();
    for (const line of el.querySelectorAll('line.actor-line')) {
      const at = line.getBoundingClientRect();
      if (at.x > box.left && at.x < box.right && at.top < box.bottom && at.bottom > box.bottom)
        line.setAttribute('y1', Number(line.getAttribute('y1')) + box.bottom - at.top + 2);
    }
  }
  // Straight segments that are neither horizontal nor vertical, ignoring the short clip onto a diamond or circle.
  let diagonals = 0;
  for (const p of el.querySelectorAll('path.flowchart-link, path.relation, path.relationshipLine')) {
    let at;
    for (const [, command, args] of p.getAttribute('d').matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
      const n = args
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      const to = n.slice(-2);
      if (command === 'L' && at && Math.abs(to[0] - at[0]) > 4 && Math.abs(to[1] - at[1]) > 4) diagonals++;
      at = to;
    }
  }
  return { svg: new XMLSerializer().serializeToString(el), width, height, diagonals };
}

if (import.meta.main) await main();
