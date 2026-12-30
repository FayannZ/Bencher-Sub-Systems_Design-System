import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as html } from "react-dom/server";
import * as native from "antd";
import * as ds from "@bencher/design-system";
import { bencherTheme, bencherDarkTheme } from "@bencher/design-system/theme";

test("native component pages keep their interactive APIs and compound members", () => {
  for (const name of ["Layout", "Row", "Col", "Input", "Table", "Form", "Modal", "Typography", "Menu",
    "Tabs", "Select", "Tag", "Alert", "Pagination", "Checkbox", "DatePicker", "Switch", "message", "Empty"]) {
    assert.equal(ds[name], native[name], name);
  }
  assert.equal(ds.Button.Group, native.Button.Group);
  assert.equal(ds.Card.Meta, native.Card.Meta);
  assert.equal(ds.Card.Grid, native.Card.Grid);
  assert.equal(ds.DataTable, native.Table);
  for (const component of [ds.Form.Item, ds.Input.Password, ds.DatePicker.RangePicker, ds.Checkbox.Group]) assert.ok(component);
  for (const theme of [bencherTheme, bencherDarkTheme]) {
    assert.equal(typeof theme.components.Input.paddingBlock, "number");
    assert.ok(theme.components.Modal);
    assert.ok(theme.components.Form);
  }
});

test("button icon slots preserve sides, native state, and link rendering", () => {
  const icon = side => h(ds.Icon, { name: "outlined/plus", "data-side": side });
  const start = html(h(ds.Button, { startIcon: icon("start"), disabled: true }, "New"));
  const end = html(h(ds.Button, { endIcon: icon("end") }, "New"));
  assert.match(start, /disabled/);
  assert.doesNotMatch(start, /ant-btn-icon-end/);
  assert.match(end, /ant-btn-icon-end/);
  const both = html(h(ds.Button, { startIcon: icon("start"), endIcon: icon("end"), href: "/new" }, "New"));
  assert.match(both, /href="\/new"/);
  assert.ok(both.indexOf('data-side="start"') < both.indexOf(">New<"));
  assert.ok(both.indexOf('data-side="end"') > both.indexOf(">New<"));
  assert.match(html(h(ds.Button, { icon: icon("end"), iconPlacement: "end", "aria-label": "Add" })), /ant-btn-icon-only/);
});

test("every icon key renders its own source SVG and brand states keep their artwork", () => {
  const root = new URL("../", import.meta.url);
  const icons = JSON.parse(readFileSync(new URL("assets/icons/index.json", root)));
  for (const { path } of icons) {
    const name = path.slice("assets/icons/".length, -4);
    const markup = html(h(ds.Icon, { name, label: name }));
    const svg = readFileSync(new URL(path, root));
    if (name.startsWith("pixel-duotone/domain/")) {
      const paths = [...svg.toString().matchAll(/ d="([^"]+)"/g)];
      assert.equal(paths.length, 2);
      for (const [, pathData] of paths) assert.ok(markup.includes('d="' + pathData + '"'), name);
      assert.ok(markup.includes('aria-label="' + name + '"'));
    } else {
      assert.ok(markup.includes(svg.toString("base64")), name);
    }
  }
  assert.match(html(h(ds.PixelArrow, { alt: "Bencher" })), /alt="Bencher"/);
  assert.match(html(h(ds.HeroGridTile, { active: true })), /data-active="true"/);
});

test("PixelBar keeps the Figma underline SVG, fixed size and decorative semantics", () => {
  const source = readFileSync(new URL("../assets/brand/pixel-bar.svg", import.meta.url));
  const markup = html(h(ds.PixelBar, {
    className: "title-marker", src: "wrong.svg", width: 12, height: 32, style: { flex: 1 },
    alt: "Bencher", "aria-hidden": false, tabIndex: 0, role: "button", draggable: true,
  }));
  const image = markup.match(/<img [^>]+>/)?.[0];
  assert.ok(image?.includes('src="data:image/svg+xml;base64,' + source.toString("base64") + '"'));
  for (const attr of ['class="title-marker"', 'width="100"', 'height="4"', 'alt=""', 'aria-hidden="true"',
    'draggable="false"', "flex:none", "width:var(--bencher-title-measure, 100px)", "height:4px", "pointer-events:none"]) {
    assert.ok(image.includes(attr), attr);
  }
  assert.doesNotMatch(image, /tabindex|role=/i);
});

test("both initially hidden icon slots remain attached to the disabled Button variant", () => {
  const page = JSON.parse(readFileSync(new URL("../figma/nodes/ant-button.json", import.meta.url)));
  const variant = page.layers.find(node => node.id === "2:49714");
  assert.equal(variant?.type, "COMPONENT");
  const slots = page.layers.filter(node => node.parent === variant.id && node.type === "INSTANCE");
  assert.deepEqual(slots.map(node => [node.id, node.visible, node.propertyReferences.visible]), [
    ["2:49715", false, "Icon Placement Start#67:4"],
    ["2:49717", false, "Icon Placement End#138:0"],
  ]);
  for (const slot of slots) {
    assert.ok(slot.source.key);
    assert.ok(Object.values(slot.properties).some(prop => prop.type === "INSTANCE_SWAP"));
    assert.ok(page.layers.some(node => node.parent === slot.id), "Missing children of " + slot.id);
  }
});

test("Empty Image publishes every Figma variant as a local illustration", () => {
  const root = new URL("../", import.meta.url);
  const { components } = JSON.parse(readFileSync(new URL("components/ant-empty.json", root)));
  const variants = components.find(c => c.name === "Empty Image").variants;
  assert.deepEqual(Object.keys(ds.emptyImages), variants.map(v => v.values.Type));
  for (const { values: { Type } } of variants) {
    const file = readFileSync(new URL("assets/empty/" + Type + ".svg", root));
    assert.equal(ds.emptyImages[Type], "data:image/svg+xml;base64," + file.toString("base64"));
    const markup = html(h(ds.Empty, { image: h(ds.EmptyImage, { type: Type }), description: "Empty" }));
    assert.ok(markup.includes('alt=""') && markup.includes('src="' + ds.emptyImages[Type] + '"'), Type);
  }
});

test("Closed Job dimensions, default and CSS lengths follow the linked Figma variants", () => {
  const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
  const catalog = JSON.parse(read("components/ant-empty.json"));
  const family = catalog.components.find(c => c.name === "Empty Image / Closed Job");
  const { layers } = JSON.parse(read("figma/nodes/ant-empty.json"));
  const css = read("styles/tokens.css");
  assert.deepEqual(Object.keys(ds.closedJobImageSizes).sort(), [...family.properties.Size.variantOptions].sort());
  for (const variant of family.variants) {
    const size = variant.values.Size;
    const { width, height } = layers.find(n => n.id === variant.id);
    assert.deepEqual(ds.closedJobImageSizes[size], { width, height });
    for (const [axis, px] of Object.entries({ width, height })) {
      assert.ok(css.includes(`--ws-empty-closed-job-${size}-${axis}: ${px}px;`));
    }
    const markup = html(h(ds.ClosedJobImage, { size }));
    assert.equal(markup, html(h(ds.EmptyImage, { type: "closed-job", size })));
    assert.ok(markup.includes(`width="${width}"`) && markup.includes(`height="${height}"`));
    if (variant.id === family.defaultVariantId) assert.equal(markup, html(h(ds.EmptyImage, { type: "closed-job" })));
  }
  assert.ok(!html(h(ds.EmptyImage, { type: "simple" })).includes("data-bencher-empty-size"));
});

test("Content Empty matches all three Figma illustrations and falls back on either axis", () => {
  const read = file => readFileSync(new URL("../" + file, import.meta.url));
  const family = JSON.parse(read("components/ant-empty.json")).components.find(c => c.name === "Empty Image / Content Empty");
  const css = read("styles/tokens.css").toString();
  const { layers } = JSON.parse(read("figma/nodes/ant-empty.json"));
  assert.deepEqual(family.properties.Size.variantOptions, ["page", "panel", "card"]);
  for (const { id, values: { Size: size } } of family.variants) {
    const { width, height } = layers.find(n => n.id === id);
    const svg = read("styles/empty/content-empty.svg");
    const [, sw, sh] = svg.toString().match(/viewBox="0 0 (\d+) (\d+)"/);
    assert.equal(width * Number(sh), height * Number(sw));
    // Pixel snapping distorts the 1.5x version of the 134 × 100 master.
    assert.doesNotMatch(svg.toString(), /crispEdges/);
    assert.deepEqual(ds.contentEmptyImageSizes[size], { width, height });
    for (const [axis, px] of Object.entries({ width, height })) {
      assert.ok(css.includes(`--ws-empty-content-empty-${size}-${axis}: ${px}px;`));
    }
    const markup = html(h(ds.ContentEmptyImage, { size }));
    assert.ok(markup.includes("data:image/svg+xml;base64," + svg.toString("base64")));
    assert.ok(markup.includes(`width="${width}"`) && markup.includes(`height="${height}"`));
    if (id === family.defaultVariantId) assert.equal(markup, html(h(ds.ContentEmptyImage)));
    assert.equal(ds.contentEmptyImageSize("page", { width, height }, 768), size);
    const smaller = { page: "panel", panel: "card", card: null }[size];
    assert.equal(ds.contentEmptyImageSize(size, { width: width - 1, height }), smaller);
    assert.equal(ds.contentEmptyImageSize(size, { width, height: height - 1 }), smaller);
  }
  assert.equal(ds.contentEmptyImageSize("page", undefined, 767), "panel");
  assert.equal(ds.contentEmptyImageSize("card", { width: 500, height: 500 }, 1024), "card");
  assert.ok(!html(h(ds.ContentEmptyImage, { available: { width: 0, height: 80 } })).includes("<img"));
});

test("Card uses the smaller axis, with compact and group overrides", () => {
  for (const [width, height, expected] of [
    [319.9, 500, "small"], [800, 159.9, "small"], [320, 160, "medium"],
    [640, 359.9, "medium"], [639.9, 360, "medium"], [640, 360, "large"],
    [800, undefined, "medium"], [undefined, 100, "small"], [0, 0, "medium"],
  ]) assert.equal(ds.cardSize({ width, height }), expected);
  const large = { width: 800, height: 400 };
  assert.equal(ds.cardSize({ ...large, inner: true }), "small");
  assert.equal(ds.cardGroupSize([large, { ...large, dense: true }]), "small");
  assert.equal(ds.cardGroupSize([large, {}]), "medium");
});
