// Input: inventory.json with independent page counts and ID/parent/visibility fingerprints,
// plus readPageLayers(pageId, start, limit) results named e.g. 2_7-0.json.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { contentHash, verifySnapshot } from "./verify-layers.mjs";

const input = process.argv[2];
if (!input) throw new Error("Usage: node scripts/import-page-layers.mjs <snapshot directory>");
const root = new URL("../", import.meta.url);
const files = readdirSync(input);
const manifestFile = new URL("figma/pages.json", root);
const manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
const inventory = JSON.parse(readFileSync(join(input, "inventory.json"), "utf8"));
assert.deepEqual(inventory.map(p => p.id), manifest.pages.map(p => p.id));
mkdirSync(new URL("figma/nodes/", root), { recursive: true });
const staged = mkdtempSync(fileURLToPath(new URL("figma/.layer-import-", root)));
try {
  for (const [index, page] of manifest.pages.entries()) {
    const { count, hidden, h } = inventory[index];
    const prefix = page.id.replace(":", "_") + "-";
    const offsets = files.filter(file => file.startsWith(prefix) && /^\d+\.json$/.test(file.slice(prefix.length)))
      .map(file => Number(file.slice(prefix.length, -5))).sort((a, b) => a - b);
    const original = contentHash();
    const styles = [], layers = [], lookup = new Map();
    for (const start of offsets) {
      assert.equal(start, layers.length, "Noncontiguous window " + page.id + "/" + start);
      const part = JSON.parse(readFileSync(join(input, prefix + start + ".json"), "utf8"));
      assert.equal(part.pageId, page.id);
      assert.equal(part.start, start);
      const refs = part.styles.map(value => {
        const key = JSON.stringify(value);
        if (!lookup.has(key)) { lookup.set(key, styles.length); styles.push(value); }
        return lookup.get(key);
      });
      for (const layer of part.layers) {
        original.append(layer, part.styles);
        layer.style = refs[layer.style];
        for (const run of layer.runs ?? []) run.style = refs[run.style];
        for (const prop of Object.values(layer.properties ?? {})) {
          if ("preferredValuesRef" in prop) prop.preferredValuesRef = refs[prop.preferredValuesRef];
        }
        layers.push(layer);
      }
    }
    const source = { count, hidden, h, sha256: original.hex() };
    verifySnapshot({ pageId: page.id, layers, styles }, page, source);
    page.nodeSnapshot = page.layers.replace("figma/layers/", "figma/nodes/").replace(/\.xml$/, ".json");
    const lines = values => values.map(value => "    " + JSON.stringify(value)).join(",\n");
    writeFileSync(join(staged, basename(page.nodeSnapshot)),
      '{\n  "pageId": ' + JSON.stringify(page.id) + ',\n  "source": ' + JSON.stringify(source)
      + ',\n  "layers": [\n' + lines(layers) + '\n  ],\n  "styles": [\n' + lines(styles) + '\n  ]\n}\n');
  }
  // Publish files only after every page has passed the independent source checks.
  for (const page of manifest.pages) {
    renameSync(join(staged, basename(page.nodeSnapshot)), new URL(page.nodeSnapshot, root));
  }
  writeFileSync(join(staged, "pages.json"), JSON.stringify(manifest, null, 2) + "\n");
  renameSync(join(staged, "pages.json"), manifestFile);
} finally {
  rmSync(staged, { recursive: true, force: true });
}
