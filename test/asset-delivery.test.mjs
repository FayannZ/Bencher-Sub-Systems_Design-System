import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GlyphInspector, Icon } from "@bencher/design-system";
import { getIcon } from "../dist/IconSource.browser.js";
import { loaders } from "../dist/generated/icon-loaders.js";
import { icons as eager } from "../dist/generated/icons-roles.js";
import * as named from "@bencher/design-system/icons";

const read = file => readFileSync(new URL("../assets/" + file, import.meta.url));
const html = (component, props) => renderToStaticMarkup(createElement(component, props));

test("all named icon exports preserve the original SVG, dimensions and accessible markup", () => {
  const catalog = JSON.parse(read("icons/index.json"));
  const unused = new Set(Object.keys(named));
  for (const { path, style, name, category } of catalog) {
    const asset = path.slice("assets/icons/".length, -4);
    const lucide = category === "Lucide Extended";
    const parts = (lucide ? name : asset).split(/[^A-Za-z0-9]+/);
    const stem = parts.map(word => word.charAt(0).toUpperCase() + word.slice(1)).join("");
    const variant = lucide && style !== "outlined" ? style[0].toUpperCase() + style.slice(1) : "";
    const symbol = stem + variant + "Icon";
    assert.ok(unused.delete(symbol), symbol);
    const props = { label: name, size: 14, style: { color: "currentColor" } };
    const markup = html(named[symbol], props);
    assert.equal(markup, html(Icon, { ...props, name: asset }), asset);
    assert.ok(markup.includes(read(path.slice(7)).toString("base64")), asset);
  }
  assert.equal(unused.size, 0);
});

test("all role icons render immediately and every lazy group contains the original artwork", async () => {
  const roles = new Set(Object.values(JSON.parse(read("icons/roles.json"))));
  assert.deepEqual(new Set(Object.keys(eager)), roles);
  const remaining = new Set(JSON.parse(read("icons/index.json")).map(({ path }) =>
    path.slice("assets/icons/".length, -4)));
  for (const asset of roles) {
    assert.ok(remaining.delete(asset));
    assert.equal(html(getIcon(asset), {}), html(Icon, { name: asset }), asset);
  }
  for (const [key, load] of Object.entries(loaders)) {
    for (const [asset, uri] of Object.entries(await load())) {
      const [family, format, slug] = asset.split("/");
      assert.equal(key, family === "lucide" ? format + "-" + slug[0] : family, asset);
      assert.ok(remaining.delete(asset), asset);
      assert.equal(uri, "data:image/svg+xml;base64," + read("icons/" + asset + ".svg").toString("base64"), asset);
    }
  }
  assert.equal(remaining.size, 0);
});

test("every GlyphInspector example remains the original Figma sample", () => {
  for (const face of ["Square", "Grid", "Circle", "Triangle", "Line"]) {
    for (const view of ["Solid", "Anchors"]) {
      const markup = html(GlyphInspector, { face, view });
      const original = read("typography/" + face + "-" + view + ".svg");
      assert.ok(markup.includes(original.toString("base64")), face + "/" + view);
      assert.match(markup, /width="480" height="232"/);
    }
  }
});
