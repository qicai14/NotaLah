import { existsSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { describe, expect, it } from 'vite-plus/test';
import { checkSvg, printedPt } from './check-diagrams.mjs';
import { blocksOf, partsOf } from './render-diagrams.mjs';

const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 100" font-size="16">${body}</svg>`;
const node =
  '<g class="node"><rect x="10" y="20" width="100" height="40" fill="#eee"/><text x="20" y="45">Ok</text></g>';

describe('render-diagrams', () => {
  it('OPS-TC40 reads every mermaid block, with either line ending', () => {
    expect(blocksOf('a\n```mermaid\nflowchart TB\n```\n```mermaid\r\nerDiagram\r\n```\n')).toEqual([
      'flowchart TB\n',
      'erDiagram\r\n',
    ]);
  });

  it('OPS-TC40 slices a diagram into parts, each link once on its child side', () => {
    const code = 'classDiagram\n  class A {\n  }\n  class B {\n  }\n  A "1" -- "0..*" B : has\n  A ..> B : reads\n';
    const [a, b] = partsOf(code, { one: ['A'], two: ['B'] });
    expect(a.code).toContain('A ..> B : reads');
    expect(a.code).not.toContain(': has');
    expect(b.code).toContain(': has');
    expect(() => partsOf(code, { one: ['A'] })).toThrow('ungrouped B');
  });
});

describe('check-diagrams', () => {
  it('OPS-TC40 scales the font to the narrower of the page width and height', () => {
    expect(printedPt(16, 850, 100)).toBeGreaterThan(8);
    expect(printedPt(16, 1700, 100)).toBeLessThan(8);
    expect(printedPt(16, 100, 2400)).toBeLessThan(8);
  });

  // CI's unit job installs no browser.
  it.skipIf(!existsSync(chromium.executablePath()))('OPS-TC40 flags overlap, clipping and small text', async () => {
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      expect(await checkSvg(page, svg(node))).toEqual([]);
      const bad = await checkSvg(
        page,
        svg(`${node}<text x="95" y="45">Across</text><text x="280" y="90">Clipped</text>
<path class="flowchart-link" d="M0,85 L200,85" stroke="#000"/><text x="120" y="90">Struck</text>
<text x="124" y="90">Stacked</text><text x="200" y="40" font-size="4">tiny</text>`),
      );
      expect(bad).toContain('overlaps a shape: "Across"');
      expect(bad).toContain('clipped by the viewBox: "Clipped"');
      expect(bad).toContain('overlaps an edge: "Struck"');
      expect(bad).toContain('overlaps a label: "Stacked"');
      await checkSvg(page, svg(node));
      const white = await page.screenshot({ clip: { x: 0, y: 0, width: 300, height: 100 } });
      await page.setContent('<body></body>');
      const blank = await page.screenshot({ clip: { x: 0, y: 0, width: 300, height: 100 } });
      expect(await checkSvg(page, svg(node), false, white)).not.toContain(
        '1 labels are blank in the PNG, such as "Ok"',
      );
      expect(await checkSvg(page, svg(node), false, blank)).toEqual(['1 labels are blank in the PNG, such as "Ok"']);
      expect(bad.at(-1)).toMatch(/^font prints at /);
    } finally {
      await browser.close();
    }
  });
});
