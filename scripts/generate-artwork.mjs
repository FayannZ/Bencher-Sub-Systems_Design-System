import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const generated = new URL("src/generated/", root);
mkdirSync(generated, { recursive: true });

function svgUrl(path) {
  const svg = readFileSync(new URL(path, root), "utf8");
  return "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
}

function writeMap(file, name, entries) {
  const keys = new Set(entries.map(([key]) => key));
  if (keys.size !== entries.length) throw new Error("Duplicate artwork key in " + file);
  const lines = entries.map(([key, path]) => "  " + JSON.stringify(key) + ": " + JSON.stringify(svgUrl(path)) + ",");
  writeFileSync(new URL(file, generated), "// Generated from the Figma SVG assets.\nexport const " + name + " = {\n" + lines.join("\n") + "\n};\n");
}

const icons = JSON.parse(readFileSync(new URL("assets/icons/index.json", root), "utf8"));
writeMap("icons.ts", "icons", icons.map(({ path }) => [path.slice("assets/icons/".length, -4), path]));
writeMap("brand.ts", "brand", ["pixel-arrow", "hero-tile-idle", "hero-tile-active"].map(name => [name, "assets/brand/" + name + ".svg"]));
