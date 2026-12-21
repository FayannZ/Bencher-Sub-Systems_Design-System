import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { labelBoxes } from "../scripts/icon-board.mjs";

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
try {
  const page = await browser.newPage({ viewport: { width: 900, height: 650 } });
  await page.goto(new URL("../boards/ant-icon.svg", import.meta.url).href);
  const items = [...labelBoxes().values()].map(({ id, x, y, width, height }) => ({ id, x, y, width, height }));
  const stats = await page.evaluate(async items => {
    const faces = await document.fonts.load('400 11px "Inter"', 'mouse-pointer-2');
    await document.fonts.ready;
    const labels = new Map([...document.querySelectorAll("text[data-figma-id]")].map(n => [n.dataset.figmaId, n]));
    let maxWidth = 0, lines = 0;
    const issues = [];
    for (const { id, x, y, width, height } of items) {
      const label = labels.get(id);
      const css = getComputedStyle(label);
      if (!css.fontFamily.includes("Inter") || css.fontWeight !== "400" || css.fontSize !== "11px" ||
        css.fill !== "rgb(0, 0, 0)" || css.textAnchor !== "middle" || css.textRendering.toLowerCase() !== "geometricprecision" ||
        label.children.length * 13 !== height) issues.push(id);
      for (const [i, span] of [...label.children].entries()) {
        const r = span.getBBox();
        maxWidth = Math.max(maxWidth, r.width);
        lines++;
        // Ink can overhang the advance at either side by a fraction of a pixel.
        if (Math.abs(r.x + r.width / 2 - x - width / 2) > 1 || r.width > width + 1 ||
          Math.abs(r.y + r.height / 2 - y - (i + 0.5) * 13) > 1.5 || i * 13 >= height) {
          issues.push([id, r.x, r.y, r.width, r.height, x, y]);
        }
      }
    }
    return { fonts: faces.filter(f => f.status === "loaded").length, lines, maxWidth, failures: issues.length, first: issues.slice(0, 4) };
  }, items);
  console.log("Browser icon board:", items.length, stats);
  assert.ok(stats.fonts);
  assert.equal(stats.failures, 0);
} finally {
  await browser.close();
}
