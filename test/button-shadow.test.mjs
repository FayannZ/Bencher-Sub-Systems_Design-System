import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url)));
const oldEffect = "S:83ae2a5c59c70c1f66d4e0cacc412a33ca69e9c7,4213:22";

test("primary shadow is disabled in token cells and every nested Figma button, including hidden instances", () => {
  const pages = read("figma/pages.json").pages;
  const source = read("tokens/ant-v6/components.json").groups.flatMap(g => g.rows);
  const row = source.find(r => r.name === "Button/primaryShadow");
  assert.deepEqual(row.values, { Light: "none", Dark: "none" });
  const buttons = read("components/ant-button.json").components.find(c => c.name === "Button");
  const primary = new Set(buttons.variants.map(v => v.id));
  const blueShadow = e => e.type === "DROP_SHADOW" && e.offset.y === 2 && e.offset.x === 0 &&
    Math.round(e.color.r * 255) === 5 && Math.round(e.color.g * 255) === 145 && e.color.b === 1;
  const keys = new Set(buttons.variants.map(v => v.key));
  let cells = 0;
  for (const page of pages) {
    const { layers, styles } = read(page.nodeSnapshot);
    const columns = new Set(layers.filter(n => n.parent === row.id).slice(1).map(n => n.id));
    for (const node of layers) {
      if (columns.has(node.parent) && node.type === "TEXT") {
        assert.equal(node.text, "none");
        cells++;
      }
      const style = styles[node.style];
      if (style.effectStyleId === oldEffect || style.effects?.some(blueShadow)) assert.fail(page.name + " " + node.id);
      if (primary.has(node.id) || (node.source && keys.has(node.source.key))) {
        assert.deepEqual(style.effects ?? [], [], node.id);
        assert.ok(!style.boundVariables?.effects && !style.effectStyleId, node.id);
      }
    }
  }
  assert.equal(cells, 2);
});
