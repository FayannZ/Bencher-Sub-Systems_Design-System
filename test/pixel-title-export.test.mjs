import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";

const html = readFileSync(new URL("../tools/pixel-title.html", import.meta.url), "utf8");
const [product, ui] = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(match => match[1]);

test("the local exporter embeds the same text and raster code as the component", () => {
  const script = fileURLToPath(new URL("../scripts/generate-pixel-title.mjs", import.meta.url));
  execFileSync(process.execPath, [script, "--check"]);
  assert.doesNotMatch(html, /(?:src|href)="https?:|\bfetch\(/);
});

test("the export contains only transparent shadow paths, sized to the longest line", () => {
  const paint = ui.slice(ui.indexOf("function renderShadow"), ui.indexOf("function setMessage"));
  for (const widths of [[56], [112], [140], [308], [112, 56], [56, 140], [188.25, 96]]) {
    const scratch = { getContext: () => ({
      scale() {}, fillText() {},
      getImageData: (_x, _y, width, height) => ({ width, data: new Uint8ClampedArray(width * height * 4).fill(255) })
    }) };
    const cells = [];
    const { svg, width, height } = runInNewContext(product + paint +
      "\nmeasureLines = () => widths.map(width => ({ width, runs: [] })); renderShadow()", {
      widths,
      text: { offsetWidth: 360, ownerDocument: { createElement: () => scratch } },
      canvas: { getContext: () => ({ fillRect(x, y, w, h) { cells.push([x, y, w, h]); } }) },
      getComputedStyle: () => ({ getPropertyValue: () => "#1769ff" })
    });
    assert.equal(width, Math.ceil(Math.max(...widths)) + 16);
    assert.equal(height, widths.length * 40);
    assert.match(svg, /^<svg .*fill="#1769FF" shape-rendering="crispEdges">(<path fill-opacity="[\d.]+" d="[M\d hvZ-]+"\/>)+<\/svg>$/);
    assert.equal(svg.match(/h4v4h-4Z/g).length, cells.length);
    for (const [x, y, w, h] of cells) {
      assert.equal(w, 4);
      assert.equal(h, 4);
      assert.ok(x + w <= widths[Math.floor(y / 40)] + 16);
      assert.ok(y + h <= height);
      if (y >= 40) assert.ok(x >= 12);
    }
  }
});
