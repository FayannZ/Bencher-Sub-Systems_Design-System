import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { designPage } from "../scripts/component-metrics.mjs";
import { contentHash } from "../scripts/verify-layers.mjs";

const json = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url)));
const typography = json("tokens/typography.json");
const card = json("tokens/card.json");
const brand = json("tokens/brand.json");
const workspace = json("tokens/workspace.json");
const aliases = new Map([...card.variables, ...brand.variables, ...workspace.variables].map(v => [v.id, v]));
function paint(v, mode) {
  const value = v.valuesByMode[mode] ?? v.valuesByMode[workspace.collection.defaultModeId];
  if (value.type !== "VARIABLE_ALIAS") return value;
  const target = aliases.get(value.id);
  // Resolve by mode name in the target collection. Dark brand ink references Card Dark.
  const collections = [brand.collection, card.collection, workspace.collection];
  const owner = collections.find(c => c.variableIds.includes(target.id));
  const sourceMode = collections.flatMap(c => c.modes).find(m => m.modeId === mode);
  const targetMode = owner.modes.find(m => m.name === sourceMode.name)?.modeId ?? owner.defaultModeId;
  return paint(target, targetMode);
}
const rgb = c => [c.r, c.g, c.b].map(n => Math.round(n * 255)).join(",");
const allowed = new Map([...aliases.values()].filter(v => v.type === "COLOR").map(v =>
  [v.id, Object.keys(v.valuesByMode).map(mode => rgb(paint(v, mode)))]
));

test("all text ranges use the correct language binding and local paints resolve to a swatch", () => {
  const face = lang => typography.variables.find(v => v.name === "fontFamily/" + lang);
  for (const page of json("figma/pages.json").pages) {
    const { layers, styles } = json(page.nodeSnapshot);
    for (const layer of layers) {
      if (layer.type !== "TEXT") continue;
      let offset = 0;
      for (const run of layer.runs) {
        assert.equal(run.start, offset, layer.id);
        offset = run.end;
        const text = layer.text.slice(run.start, run.end);
        const style = styles[run.style];
        function check(lang) {
          const v = face(lang);
          assert.equal(style.boundVariables?.fontFamily?.id, v.id, layer.id);
          assert.equal(style.fontName.family, v.valuesByMode[typography.collection.defaultModeId], layer.id);
        }
        if (/[\p{Script=Han}\u3000-\u303f\uff01-\uff60]/u.test(text)) check("Chinese");
        if (style.fontName.family === "Geist Pixel") {
          assert.equal(page.id, "2:10");
          check("Marketing");
          const face = typography.variables.find(v => v.name === "fontStyle/Marketing/" + style.fontName.style);
          assert.equal(style.boundVariables.fontStyle?.id, face.id, layer.id);
        } else if (style.fontName.family === "Share Tech Mono") {
          assert.match(text, /^\s*(?:Bencher(?:\s*AI)?|AI)\s*$/i, layer.id);
          check("Wordmark");
        } else if (style.fontName.family === "Geist Mono") {
          assert.doesNotMatch(text, /[A-Za-z]/, layer.id);
          check("Numeric");
        } else if (/[A-Za-z]/.test(text)) check("English");
        if (page.id === "2:75728" && /^(Mo|Tu|We|Th|Fr|Sa|Su)$/.test(text)) check("English");
        if (page.id === "2:75728" && /^\d{1,2}$/.test(text)) check("Numeric");
      }
      assert.equal(offset, layer.text.length, layer.id);
    }
    for (const style of styles) {
      for (const key of ["fills", "strokes", "effects"]) {
        for (const p of style[key] ?? []) {
          const id = p.boundVariables?.color?.id;
          if (allowed.has(id)) assert.ok(allowed.get(id).includes(rgb(p.color)), page.name + " " + id);
        }
      }
    }
  }
});

test("Light and Dark H3 ratios are static labels, while H3 sizes remain bound", () => {
  const { layers, styles } = json("figma/nodes/ant-variables-tokens.json");
  const byId = new Map(layers.map(layer => [layer.id, layer]));
  const size = typography.variables.find(v => v.name === "fontSize/H3");
  const numeric = typography.variables.find(v => v.name === "fontFamily/Numeric");
  const rows = json("tokens/ant-v6/map.json").groups.flatMap(group => group.rows);
  const cell = (id, name, mode) => {
    const row = rows.find(r => r.name === name);
    const label = byId.get(id);
    assert.equal(byId.get(label.parent).parent, row.id, id);
    assert.equal(label.text, row.values[mode], id);
    return styles[label.style].boundVariables;
  };
  for (const [mode, ratioId, sizeId] of [
    ["Light", "2:29537", "2:29433"],
    ["Dark", "2:29539", "2:29435"]
  ]) {
    const ratio = cell(ratioId, "lineHeightHeading3", mode);
    assert.equal(byId.get(ratioId).text, "1.4", mode);
    assert.equal(ratio?.characters, undefined, mode);
    assert.deepEqual(ratio?.fontFamily.map(ref => ref.id), [numeric.id], mode);
    assert.equal(cell(sizeId, "fontSizeHeading3", mode).characters.id, size.id, mode);
  }
});

test("Card and Card Inner variants retain the corresponding radius, border and effect", () => {
  const page = designPage("ant-card");
  for (const name of ["Card", "Card Inner"]) {
    const variants = page.components.find(c => c.name === name).variants;
    assert.equal(variants.length, 12);
    for (const { id, values: { Size, Bordered, Hover } } of variants) {
      const style = page.styles[page.nodes.get(id).style];
      const [key, radius] = { small: ["sm", 16], medium: ["md", 20], large: ["lg", 24] }[Size];
      const effect = "Card/" + key + "/" + (Hover === "True" ? "hover" : "default");
      assert.equal(style.cornerRadius, radius, id);
      assert.equal(Boolean(style.strokes?.length), Bordered === "True", id);
      assert.equal(style.effectStyleId, card.styles.find(s => s.name === effect).id, id);
    }
  }
});

test("resolved snapshot checksums detect hidden text edits despite identical structural IDs", () => {
  function hash(index, family) {
    const digest = contentHash();
    const styles = [{ opacity: 1 }];
    styles[index] = { fontName: { family } };
    digest.append({ id: "I1:2;3:4", parent: "1:2", visible: false, style: 0,
      runs: [{ start: 0, end: 1, style: index }] }, styles);
    return digest.hex();
  }
  assert.equal(hash(1, "Inter"), hash(2, "Inter"));
  assert.notEqual(hash(1, "Inter"), hash(1, "Geist"));
});

test("all Button instances keep their Figma slot dimensions and Chinese weight, including hidden layers", () => {
  const weight = typography.variables.find(v => v.name === "Button/fontWeightLGChinese");
  const buttons = designPage("ant-button");
  const variants = new Map(buttons.components.flatMap(f => (f.variants ?? [])
    .filter(v => v.values["Icon Only"] != null)
    .map(v => [v.id, v.values])));
  let slots = 0;
  let labels = 0;
  for (const page of json("figma/pages.json").pages) {
    const { layers, styles } = json(page.nodeSnapshot);
    const parents = new Map();
    for (const layer of layers) {
      const variant = variants.get(layer.source?.id ?? layer.id);
      if (variant) parents.set(layer.id, variant);
      const parent = parents.get(layer.parent);
      if (!parent) continue;
      if (layer.name === "Icon" && layer.type === "INSTANCE") {
        const sizes = parent["Icon Only"] === "True" ? { small: 14, middle: 16, large: 18 } : { small: 14, middle: 16, large: 16 };
        const size = sizes[parent.Size];
        assert.deepEqual([layer.width, layer.height, Number(layer.properties.Size.value), layer.source.name],
          [size, size, size, "Size=" + size], layer.id);
        slots++;
      }
      if (layer.type !== "TEXT") continue;
      for (const run of layer.runs) {
        const style = styles[run.style];
        const chinese = /[\p{Script=Han}\u3000-\u303f\uff01-\uff60]/u.test(layer.text.slice(run.start, run.end));
        const largeChinese = parent.Size === "large" && chinese;
        assert.equal(style.boundVariables?.fontWeight?.id === weight.id, largeChinese, layer.id);
        if (largeChinese) {
          assert.equal(style.fontName.variationSettings.wght, 500, layer.id);
          labels++;
        }
      }
    }
  }
  assert.ok(slots > variants.size && labels > 0);
});
