import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { bencherSpacing } from "@bencher/design-system";
import { bencherSpacing as themeSpacing, bencherTheme, bencherDarkTheme } from "@bencher/design-system/theme";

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

test("workspace inline padding is independent of the grid and vertical padding", () => {
  const inline = variables.find(v => v.name === "shell/inline");
  assert.equal(byId.get(value(inline).id).name, "scale/48");
  const { shell, grid } = bencherSpacing;
  assert.deepEqual([shell.top, shell.inline, shell.bottom, grid.margin, grid["margin-sm"]], [24, 48, 32, 32, 16]);
  const workspace = readFileSync(new URL("../styles/workspace.css", import.meta.url), "utf8");
  assert.ok(workspace.includes("--ws-shell-x: " + inline.codeSyntax.WEB + ";"));
});

test("flow headers use 36px in all layout variants, diagrams and nested instances", () => {
  const header = variables.find(v => v.name === "shell/header-body");
  assert.equal(byId.get(value(header).id).name, "scale/36");
  assert.equal(bencherSpacing.shell["header-body"], 36);
  assert.equal(bencherSpacing.scale[24], 24);
  const consumers = new Set();
  const guides = new Set();
  for (const page of read("figma/pages.json").pages) {
    const { layers, styles } = read(page.nodeSnapshot);
    for (const n of layers) {
      const style = styles[n.style];
      for (const [field, ref] of Object.entries(style.boundVariables ?? {})) {
        if (ref.id !== header.id) continue;
        const guide = field === "height";
        assert.equal(guide ? n.height : style[field], 36, page.name + " " + n.id);
        (guide ? guides : consumers).add(n.id);
      }
    }
  }
  assert.ok(consumers.size >= 45);
  for (const id of ["163:808", "164:1455", "165:777", "165:883", "446:126020", "449:172798"]) {
    assert.ok(consumers.has(id), id);
  }
  for (const id of ["446:130498", "446:130539"]) assert.ok(guides.has(id), id);
  const { components, styles } = read("components/ant-layout.json");
  for (const variant of components.find(c => c.id === "449:173967").variants) {
    assert.ok(consumers.has(variant.id));
    assert.equal(styles[variant.style].itemSpacing, 36);
  }
});

test("every section spacing binding resolves to 48 px, including hidden instances", () => {
  const sections = variables.find(v => v.name === "region/sections");
  assert.equal(byId.get(value(sections).id).name, "scale/48");
  assert.equal(bencherSpacing.region.sections, 48);
  const consumers = new Set();
  for (const page of read("figma/pages.json").pages) {
    const { layers, styles } = read(page.nodeSnapshot);
    for (const layer of layers) {
      const style = styles[layer.style];
      for (const [field, ref] of Object.entries(style.boundVariables ?? {})) {
        if (ref.id !== sections.id) continue;
        assert.equal(style[field], bencherSpacing.region.sections, page.name + " " + layer.id + " " + field);
        consumers.add(layer.id);
      }
    }
  }
  for (const id of ["164:1390", "2:74444", "2:74455", "2:74466", "209:768", "209:779", "209:790", "179:1232"]) {
    assert.ok(consumers.has(id), "Missing region/sections binding on " + id);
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
  // Two component-specific aliases live on Alert itself, outside the spacing rulers.
  const insets = new Set(["inset/alert-description-x", "inset/alert-description-y"]);
  assert.deepEqual(bound, new Set(variables.filter(v => !insets.has(v.name)).map(v => v.id)));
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

test("only described Alerts bind the two local 16px insets, including banners", () => {
  const catalog = read("components/ant-alert.json");
  const page = read("figma/nodes/ant-alert.json");
  const { variants } = catalog.components.find(c => c.name === "Alert");
  assert.equal(variants.length, 24);
  assert.equal(variants.filter(v => v.values.Description === "True").length, 12);
  for (const variant of variants) {
    const detailed = variant.values.Description === "True";
    const node = page.layers.find(l => l.id === variant.id);
    assert.deepEqual([variant.height, node.height], detailed ? [130, 130] : [40, 40]);
    for (const [field, axis] of Object.entries({ paddingLeft: "x", paddingRight: "x", paddingTop: "y", paddingBottom: "y" })) {
      const name = "alert-description-" + axis;
      const variable = variables.find(v => v.name === "inset/" + name);
      assert.equal(bencherSpacing.inset[name], 16);
      for (const style of [page.styles[node.style], catalog.styles[variant.style]]) {
        assert.equal(style[field], detailed ? 16 : axis === "x" ? 12 : 8, variant.name);
        const ref = style.boundVariables[field];
        if (detailed) assert.equal(ref.id, variable.id, variant.name);
        else assert.ok(!byId.get(ref?.id)?.name.startsWith("inset/alert-description-"), variant.name);
      }
    }
  }
  for (const theme of [bencherTheme, bencherDarkTheme]) {
    assert.equal(theme.components.Alert.withDescriptionPadding, "16px");
    assert.equal(theme.components.Alert.defaultPadding, "8px 12px");
  }
});
