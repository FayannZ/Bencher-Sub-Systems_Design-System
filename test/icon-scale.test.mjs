import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Chevron, LoadingImage, bencherIconSizes, bencherSpacing, loadingImageSizes } from "@bencher/design-system";
import { bencherIconSizes as themeSizes } from "@bencher/design-system/theme";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const json = file => JSON.parse(read(file));
const render = (component, props) => renderToStaticMarkup(createElement(component, props));

test("all Chevron variants resolve through the Figma size atoms and the published CSS", () => {
  const { variables } = json("tokens/icon-sizes.json");
  const css = read("styles/tokens.css");
  assert.deepEqual(bencherIconSizes, themeSizes);
  assert.deepEqual(Object.values(bencherIconSizes.size), [12,14,16,18,20,22,24,28,32,36,48]);
  const family = json("components/ant-icon.json").components.find(f => f.id === "534:1113");
  const { layers, styles } = json("figma/nodes/ant-icon.json");
  const map = new Map(layers.map(n => [n.id, n]));
  const children = new Map();
  for (const n of layers) {
    if (!children.has(n.parent)) children.set(n.parent, []);
    children.get(n.parent).push(n);
  }
  const seen = new Set();
  for (const v of family.variants) {
    const textStyle = v.values["Text style"], direction = v.values.Direction.toLowerCase();
    const n = map.get(v.id), bindings = styles[n.style].boundVariables;
    const alias = variables.find(t => t.id === bindings.width.id);
    assert.deepEqual(bindings.height, bindings.width);
    assert.equal(alias.name, "chevron/" + textStyle);
    const atom = variables.find(t => t.id === Object.values(alias.valuesByMode)[0].id);
    const px = Object.values(atom.valuesByMode)[0];
    assert.equal(px, bencherIconSizes.chevron[textStyle]);
    assert.deepEqual([v.width,v.height,n.width,n.height],[px,px,px,px]);
    assert.ok(css.includes("--ws-icon-size-" + px + ": " + px + "px;"));
    assert.ok(css.includes("--ws-icon-chevron-" + textStyle.toLowerCase() + ": " + atom.codeSyntax.WEB + ";"));
    assert.ok(render(Chevron,{textStyle,direction}).includes("--ws-icon-chevron-" + textStyle.toLowerCase()));
    // Resolve the nested Figma instance into the same 24-unit coordinate system as the React SVG.
    let vector = n, x = 0, y = 0;
    while (vector.type !== "VECTOR") {
      const [child, ...other] = children.get(vector.id);
      assert.equal(other.length, 0);
      vector = child;
      x += child.transform[0][2];
      y += child.transform[1][2];
    }
    const stroke = styles[vector.style];
    const points = path => path.match(/-?[0-9.]+/g).map(Number);
    const actual = render(Chevron, { textStyle, direction });
    const xy = points(stroke.vectorPaths[0].data).map((p, i) => (p + (i % 2 ? y : x)) * 24 / px);
    assert.deepEqual(points(actual.match(/<path d="([^"]+)"/)[1]), xy, v.name);
    assert.ok(actual.includes('stroke-width="' + stroke.strokeWeight + '"'));
    assert.ok(actual.includes('stroke-linejoin="' + stroke.strokeJoin.toLowerCase() + '"'));
    assert.ok(actual.includes('stroke-linecap="' + stroke.strokeCap.toLowerCase() + '"'));
    seen.add(textStyle + "/" + direction);
  }
  assert.equal(seen.size,36);
  assert.match(render(Chevron,{label:"打开"}), /aria-label="打开"/);
});

test("Bencher loading illustration exposes all three master sizes", () => {
  const f = json("components/ant-empty.json").components.find(c => c.name === "Loading Image / Bencher");
  assert.equal(f.variants.length,3);
  for (const {width,height,values:{Size:size}} of f.variants) {
    assert.deepEqual(loadingImageSizes[size], [width,height]);
    const html = render(LoadingImage,{size});
    assert.ok(html.includes('width="' + width + '" height="' + height + '"'));
    assert.ok(html.includes(Buffer.from(read("styles/loading/bencher-loading.svg")).toString("base64")));
  }
});

test("Figma shell and grid padding reach the corresponding workspace consumers", () => {
  assert.deepEqual([bencherSpacing.shell.top,bencherSpacing.shell.bottom,
    bencherSpacing.grid.margin,bencherSpacing.grid["margin-sm"]], [24,32,32,16]);
  const keys = new Map(json("tokens/spacing.json").variables.filter(v =>
    ["shell/top","shell/bottom","shell/inline","grid/margin","grid/margin-sm"].includes(v.name)).map(v=>[v.id,v.name.split("/")]));
  const tested = new Set();
  for (const p of json("figma/pages.json").pages) {
    const {layers,styles} = json(p.nodeSnapshot);
    for (const node of layers) {
      const s = styles[node.style];
      for (const [field,ref] of Object.entries(s.boundVariables ?? {})) {
        if (!keys.has(ref.id) || !/^(padding(Top|Right|Bottom|Left)|itemSpacing|width|height)$/.test(field)) continue;
        const [group,key] = keys.get(ref.id);
        assert.equal(s[field] ?? node[field],bencherSpacing[group][key],p.name + " " + node.id + " " + field);
        tested.add(ref.id);
      }
    }
  }
  assert.deepEqual(tested,new Set(keys.keys()));
});
