import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PixelPageTitle } from "@bencher/design-system";

const { layers, styles } = JSON.parse(readFileSync(new URL("../figma/nodes/brand-components.json", import.meta.url)));
const children = id => layers.filter(node => node.parent === id);
const variants = children("808:830");

test("all page title variants place the shared Figma underline below the last line", () => {
  assert.equal(variants.length, 6);
  for (const variant of variants) {
    const [text, line] = children(variant.id);
    assert.equal(text.text, variant.name.slice(3));
    assert.equal(line.source.id, "805:766");
    assert.deepEqual([text.transform[0][2], text.width, text.height], [0, variant.width, 40]);
    assert.deepEqual([line.transform[0][2], line.transform[1][2], line.width, line.height], [0, 42, text.width, 4]);
    assert.equal(styles[variant.style].itemSpacing, 2);
    assert.equal(variant.height, 46);
  }
});

test("server markup contains one semantic heading and one decorative underline, even for multiline titles", () => {
  for (const title of [...variants.map(v => children(v.id)[0].text), "第 12 期 AI 复核", "项目成员\n权限管理"]) {
    const html = renderToStaticMarkup(createElement(PixelPageTitle, { id: "title", className: "local" }, title));
    assert.equal(html.replace(/<[^>]+>/g, ""), title);
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    assert.match(html, /<h1 id="title" class="bencher-pixel-page-title bencher-heading-h1-latin local">/);
    assert.equal(html.match(/<img\b/g)?.length, 1);
    assert.match(html, /<\/span><img [^>]*width="100" height="4" alt="" aria-hidden="true"/);
    assert.doesNotMatch(html, /canvas/);
    assert.match(html, /class="bencher-cjk"/);
    if (title.includes("12")) assert.match(html, /class="bencher-numeric">12<\/span>/);
  }
});

test("the Figma marker has two separated blue tail cells backed by opaque white", () => {
  const [group] = children("805:766");
  const [line, first, second] = children(group.id);
  assert.equal(group.width, 50);
  const blue = "VariableID:2:74477";
  assert.deepEqual([line.transform[0][2], line.width, line.height], [0, 34, 4]);
  assert.equal(styles[line.style].boundVariables.fills[0].id, blue);
  for (const [pair, x, opacity] of [[first, 34, .531], [second, 42, .2025]]) {
    assert.deepEqual([pair.transform[0][2], pair.width, pair.height], [x, 8, 4]);
    const [cell] = children(pair.id);
    assert.deepEqual([cell.transform[0][2], cell.width, cell.height], [4, 4, 4]);
    const bg = styles[cell.style].fills[0];
    assert.deepEqual(bg.color, { r: 1, g: 1, b: 1 });
    assert.equal(bg.opacity, 1);
    const [overlay] = children(cell.id);
    const paint = styles[overlay.style];
    assert.equal(paint.boundVariables.fills[0].id, blue);
    assert.ok(Math.abs(paint.opacity - opacity) < 1e-6);
  }
});

test("the two-line Figma layout has no marker between lines", () => {
  const [top, bottom, marker] = children("809:777");
  assert.deepEqual(children(top.id).map(n => n.type), ["TEXT"]);
  assert.deepEqual(children(bottom.id).map(n => n.type), ["TEXT"]);

  assert.equal(marker.source.id, "805:766");
  assert.equal(marker.transform[1][2], 82);
});
