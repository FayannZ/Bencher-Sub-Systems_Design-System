import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { bencherSpacing } from "@bencher/design-system";
import { bencherSpacing as themeSpacing } from "@bencher/design-system/theme";

const read = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url)));
const { variables, collections } = read("tokens/spacing.json");
const byId = new Map(variables.map(v => [v.id, v]));
const value = v => v.valuesByMode[collections.find(c => c.id === v.collection).defaultModeId];
const css = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");

test("all spacing values and aliases reach the public CSS and both TS entry points", () => {
  assert.equal(bencherSpacing, themeSpacing);
  assert.equal(byId.size, variables.length);
  assert.deepEqual(collections.flatMap(c => c.variableIds), [...byId.keys()]);
  const declarations = new Map([...css.matchAll(/(--ws-spacing-[\w-]+): ([^;]+);/g)].map(m => [m[1], m[2]]));
  assert.equal(declarations.size, variables.length);
  for (const v of variables) {
    const [group, name] = v.name.split("/");
    const key = "--ws-spacing-" + group + "-" + name;
    const scale = group === "scale" ? v : byId.get(value(v).id);
    assert.equal(v.codeSyntax.WEB, "var(" + key + ")");
    assert.equal(declarations.get(key), group === "scale" ? value(v) + "px" : scale.codeSyntax.WEB);
    assert.equal(bencherSpacing[group][name], value(scale), v.name);
  }
});

test("spacing rulers and mobile grid panels use their actual Figma bindings", () => {
  const sample = read("figma/nodes/spacing.json");
  const bound = new Set();
  for (const node of sample.layers) {
    const style = sample.styles[node.style];
    for (const [field, ref] of Object.entries(style.boundVariables ?? {})) {
      if (!/^(itemSpacing|padding(Top|Bottom|Left|Right))$/.test(field)) continue;
      const v = byId.get(ref.id);
      if (!v) continue;
      bound.add(v.id);
      const [group, name] = v.name.split("/");
      assert.equal(style[field], bencherSpacing[group][name], node.id + " " + field);
    }
  }
  assert.deepEqual(bound, new Set(byId.keys()));
  const button = sample.layers.find(n => n.type === "INSTANCE" && n.source?.id === "2:49710");
  const [icon, label] = sample.layers.filter(n => n.parent === button.id && n.visible);
  assert.equal(label.transform[0][2] - icon.transform[0][2] - icon.width, bencherSpacing.inline["icon-text"]);
  const grid = read("figma/nodes/ant-grid.json");
  const cards = variables.find(v => v.name === "region/cards");
  const stack = grid.layers.find(n => grid.styles[n.style].boundVariables?.itemSpacing?.id === cards.id);
  assert.ok(stack, "Missing mobile panel spacing binding");
  const [first, second] = grid.layers.filter(n => n.parent === stack.id);
  assert.equal(second.transform[1][2] - first.transform[1][2] - first.height, bencherSpacing.region.cards);
  assert.equal(bencherSpacing.region.cards, 16);
  assert.equal(bencherSpacing.grid["gutter-sm"], 8);
});
