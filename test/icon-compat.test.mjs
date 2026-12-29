import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Icon } from "@bencher/design-system";

const read = file => JSON.parse(readFileSync(new URL("../assets/icons/" + file, import.meta.url), "utf8"));
const html = name => renderToStaticMarkup(h(Icon, { name, label: "图标" }));
test("all legacy keys and semantic roles render their target artwork and accessible label", () => {
  const aliases = read("aliases.json");
  const roles = read("roles.json");
  assert.equal(Object.keys(aliases).length, 825);
  assert.equal(Object.keys(roles).length, 85);
  for (const [name, target] of Object.entries({ ...aliases, ...roles })) {
    assert.equal(html(name), html(target), name);
    assert.ok(html(name).includes('aria-label="图标"'));
  }
  assert.equal(aliases["outlined/delete"], "lucide/outlined/trash");
  assert.notEqual(html("outlined/delete"), html("lucide/outlined/delete"));
  assert.equal(html("duotone/heart"), html("lucide/duotone/heart"));
  assert.equal(html("role/action.close"), html("lucide/outlined/x"));
});
test("Lucide catalog and replacement styles cover all three source formats", () => {
  const counts = {};
  for (const item of read("index.json").filter(i => i.category === "Lucide Extended")) {
    counts[item.style] = (counts[item.style] ?? 0) + 1;
  }
  assert.deepEqual(counts, { outlined: 2133, solid: 1658, duotone: 1450 });
  const css = readFileSync(new URL("../styles/native-icons.css", import.meta.url), "utf8");
  for (const name of ["search", "down", "calendar", "close-circle"]) assert.ok(css.includes('svg[data-icon="' + name + '"]'));
});

test("each legacy native import matches the replacement selector for its real SVG and theme", () => {
  const require = createRequire(import.meta.url);
  const css = readFileSync(new URL("../styles/native-icons.css", import.meta.url), "utf8");
  const selectors = new Map();
  const pattern = /svg\[data-icon="([^"]+)"\]\[viewBox="([^"]+)"\]:has\((>g:nth-child\(1\))?>path:nth-child\((\d+)\)\[d\^="([^"]+)"\]\)/g;
  for (const [, name, box, scope, pos, prefix] of css.matchAll(pattern)) {
    const matches = selectors.get(name) ?? [];
    matches.push({ box, scope, pos: Number(pos) - 1, prefix });
    selectors.set(name, matches);
  }
  const dir = dirname(require.resolve("@ant-design/icons-svg/lib/asn/PlusOutlined"));
  const native = new Map();
  for (const file of readdirSync(dir).filter(path => path.endsWith(".js"))) {
    const def = require(join(dir, file)).default;
    native.set((def.theme === "twotone" ? "two-tone" : def.theme) + "/" + def.name, def);
  }
  for (const key of Object.keys(read("aliases.json"))) {
    const [style, legacyName] = key.split("/");
    const name = { frame: "moon", "alipay-circle-1": "alipay-circle" }[legacyName] ?? legacyName;
    const def = native.get(style + "/" + name);
    assert.ok(def, key);
    const svg = typeof def.icon === "function" ? def.icon("black", "silver") : def.icon;
    assert.ok(selectors.get(name)?.some(m => m.box === svg.attrs.viewBox && (m.scope ? svg.children[0].children : svg.children)[m.pos]?.attrs.d?.startsWith(m.prefix)), key);
  }
});

test("Figma variables, role masters and every nested icon slot resolve to the published glyph", () => {
  const json = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url)));
  const { collections, variables } = json("tokens/icons.json");
  const byId = new Map(variables.map(v => [v.id, v]));
  const roles = read("roles.json");
  const assets = new Map(read("index.json").filter(asset => asset.id).map(asset => [asset.id, asset]));
  const nodes = json("figma/nodes/ant-icon.json").layers;
  const masters = new Map(nodes.filter(n => n.type === "COMPONENT" &&
    (n.name.startsWith("Lucide/") || n.name.startsWith("Pixel Duotone/Domain/"))).map(n => [n.id, n]));
  assert.equal(masters.size, assets.size);
  for (const [id, master] of masters) {
    const asset = assets.get(id);
    assert.ok(asset, master.name);
    const svg = readFileSync(new URL("../" + asset.path, import.meta.url), "utf8").trim();
    assert.equal(createHash("sha256").update(svg).digest("hex"), asset.sha256, master.name);
    assert.equal(master.name, asset.category === "Pixel Duotone"
      ? "Pixel Duotone/Domain/" + asset.name : "Lucide/" + asset.style + "/" + asset.name);
    assert.deepEqual([asset.width, asset.height], [master.width, master.height]);
  }
  const map = collections.find(c => c.name === "Bencher · Icon Map");
  const aliases = collections.find(c => c.name === "Bencher · Icon Alias");
  const targets = {};
  for (const id of aliases.variableIds) {
    const v = byId.get(id);
    const reference = v.valuesByMode[aliases.defaultModeId];
    assert.equal(reference.type, "VARIABLE_ALIAS");
    const glyph = byId.get(reference.id);
    assert.equal(glyph.collection, map.id);
    const role = "role/" + v.name.slice("icon/".length).replaceAll("/", ".");
    targets[role] = glyph.valuesByMode[map.defaultModeId].replace(/^Lucide\//, "lucide/");
  }
  assert.deepEqual(targets, roles);
  const definitions = json("figma/nodes/ant-variables-tokens.json").layers;
  const roleMasters = new Map(definitions.filter(n => n.type === "COMPONENT" && n.name.startsWith("Icon Role/")).map(n => [n.id, n]));
  assert.equal(roleMasters.size, aliases.variableIds.length);
  for (const page of json("figma/pages.json").pages) {
    const { layers } = json(page.nodeSnapshot);
    const glyphs = new Map();
    for (const node of layers) {
      if (!node.source?.name.startsWith("Lucide/")) continue;
      const master = masters.get(node.source.id);
      assert.equal(master?.key, node.source.key, node.id);
      assert.equal(master.name, node.source.name, node.id);
      glyphs.set(node.parent, master.name.replace(/^Lucide\//, "lucide/"));
    }
    for (const node of layers) {
      const source = node.type === "COMPONENT" ? node : node.source;
      if (!source?.name.startsWith("Icon Role/")) continue;
      const role = source.name.replace("Icon Role/", "role/");
      assert.equal(roleMasters.get(source.id)?.key, source.key, node.id);
      assert.ok(roles[role], role);
      assert.equal(glyphs.get(node.id), roles[role], page.name + " " + node.id);
    }
  }
});
