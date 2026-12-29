import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PixelPageTitle } from "@bencher/design-system";
import { shadowRows } from "../dist/PixelPageTitle.js";

test("one accessible heading survives server rendering without a canvas implementation", () => {
  for (const title of ["概览", "我的题目", "复核工作台", "第 12 期 AI 复核", "项目质检与复核任务管理"]) {
    const html = renderToStaticMarkup(createElement(PixelPageTitle, { id: "title", className: "local" }, title));
    assert.equal(html.replace(/<[^>]+>/g, ""), title);
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    assert.match(html, /<h1 id="title" class="bencher-pixel-page-title bencher-heading-h1-latin local">/);
    assert.equal(html.match(/<img\b/g)?.length, 1);
    assert.match(html, /width="12" height="32" alt="" aria-hidden="true"/);
    assert.match(html, /<canvas aria-hidden="true"[^>]*><\/canvas>/);
    assert.match(html, /class="bencher-cjk"/);
    if (title.includes("12")) assert.match(html, /class="bencher-numeric">12<\/span>/);
  }
});

// A cell is 4 CSS pixels and has 12 × 12 alpha samples at the design resolution.
function mask(columns) {
  const width = columns * 12;
  return { width, data: new Uint8ClampedArray(width * 7 * 12 * 4) };
}

test("the A3 shadow quantizes glyph coverage with a one-cell offset", () => {
  const image = mask(5);
  for (let y = 0; y < 12; y++) {
    for (let x = 0; x < image.width; x++) {
      image.data[(y * image.width + x) * 4 + 3] = [23, 25, 52, 105, 189][Math.floor(x / 12)];
    }
  }
  const rows = shadowRows(image, false, false);
  assert.deepEqual(rows[0], [0, 0, 0, 0, 1, 2, 3, 4]);
  assert.ok(rows.slice(1).flat().every(level => level === 0));
});

test("changing line length keeps fixed cell sizes and places the bar and tail fragments only once", () => {
  for (const columns of [7, 14, 28, 35, 42, 56, 84]) {
    const image = mask(columns);
    const single = shadowRows(image, true, true);
    const first = shadowRows(image, true, false);
    const middle = shadowRows(image, false, false);
    const last = shadowRows(image, false, true);
    assert.equal(single.length, 7);
    assert.equal(single[0].length * 4, columns * 4 + 16);
    assert.ok(middle.flat().every(value => !value));
    assert.deepEqual(single.map(row => row.at(-1)), [3, 1, 0, 0, 0, 2, 1]);
    assert.deepEqual(first, single.map(row => row.slice(0, -1)));
    assert.deepEqual(first[5].slice(0, 3), [4, 3, 2]);
    assert.deepEqual(last, single.map(row => [0, 0, 0, ...row.slice(3)]));
  }
});
