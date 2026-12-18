import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

const root = new URL("../", import.meta.url);
const read = file => JSON.parse(readFileSync(new URL(file, root), "utf8"));

// Hash resolved records so style-table reindexing is harmless, but changes to any
// nested property (including hidden instance overrides and text runs) are detected.
export function contentHash() {
  const digest = createHash("sha256");
  function append(layer, styles) {
    const lookup = index => {
      assert.ok(styles[index], "Unresolved style for " + layer.id);
      return styles[index];
    };
    const record = { ...layer, style: lookup(layer.style) };
    if (layer.runs) record.runs = layer.runs.map(run => ({ ...run, style: lookup(run.style) }));
    if (layer.properties) {
      record.properties = Object.fromEntries(Object.entries(layer.properties).map(([key, prop]) => {
        const { preferredValuesRef, ...rest } = prop;
        if (preferredValuesRef != null) rest.preferredValues = lookup(preferredValuesRef);
        return [key, rest];
      }));
    }
    digest.update(JSON.stringify(record) + "\n");
  }
  return { append, hex: () => digest.digest("hex") };
}

export function verifySnapshot(snapshot, page, source) {
  assert.equal(snapshot.pageId, page.id);
  assert.equal(snapshot.layers.length, source.count, page.name + " layer count");
  const seen = new Set([page.id]);
  const ids = new Map();
  const content = contentHash();
  let hidden = 0;
  let fingerprint = 2166136261;
  for (const layer of snapshot.layers) {
    content.append(layer, snapshot.styles);
    assert.ok(seen.has(layer.parent), "Missing parent " + layer.parent);
    assert.ok(!seen.has(layer.id), "Duplicate layer " + layer.id);
    seen.add(layer.id);
    ids.set(layer.id, layer);
    assert.equal(typeof layer.visible, "boolean");
    if (!layer.visible) hidden++;
    for (const ch of layer.id + "|" + layer.parent + "|" + Number(layer.visible) + "\n") {
      fingerprint = Math.imul(fingerprint ^ ch.charCodeAt(0), 16777619) >>> 0;
    }
    assert.ok(snapshot.styles[layer.style], "Missing style " + layer.id);
    for (const run of layer.runs ?? []) assert.ok(snapshot.styles[run.style]);
    for (const prop of Object.values(layer.properties ?? {})) {
      if ("preferredValuesRef" in prop) assert.ok(Array.isArray(snapshot.styles[prop.preferredValuesRef]));
    }
  }
  assert.equal(content.hex(), source.sha256, page.name + " resolved layer content");
  assert.equal(hidden, source.hidden, page.name + " invisible layer count");
  assert.equal(fingerprint, source.h, page.name + " layer ID / parent / visibility fingerprint");
  if (page.catalog) {
    for (const family of read(page.catalog).components) {
      for (const node of [family, ...(family.variants ?? [])]) {
        const actual = ids.get(node.id);
        assert.ok(actual, "Missing component " + node.id);
        assert.equal(actual.key, node.key, "Component key mismatch " + node.id);
      }
    }
  }
  return ids;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const pages = read("figma/pages.json").pages;
  const images = new Set();
  function collectImages(value) {
    if (!value || typeof value !== "object") return;
    if (typeof value.imageHash === "string") images.add(value.imageHash);
    for (const field of Object.values(value)) collectImages(field);
  }
  for (const page of pages) {
    const snapshot = read(page.nodeSnapshot);
    verifySnapshot(snapshot, page, snapshot.source);
    collectImages(snapshot.styles);
  }
  const imageDir = new URL("assets/images/", root);
  for (const name of readdirSync(imageDir)) {
    const hash = createHash("sha1").update(readFileSync(new URL(name, imageDir))).digest("hex");
    assert.ok(name.startsWith(hash + "."), "Image byte mismatch " + name);
    assert.ok(images.delete(hash), "Unreferenced or repeated source image " + name);
  }
  assert.equal(images.size, 0, "Missing Figma image fills: " + [...images].join(", "));
  console.log("Verified layer content, ancestry, visibility and component keys on " + pages.length + " pages.");
}
