import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { generateNativeIconStyles } from "./generate-native-icon-styles.mjs";

const root = new URL("../", import.meta.url);
const generated = new URL("src/generated/", root);
mkdirSync(generated, { recursive: true });
const read = file => JSON.parse(readFileSync(new URL(file, root), "utf8"));
const svgUrl = path => "data:image/svg+xml;base64," + readFileSync(new URL(path, root)).toString("base64");

function writeMap(file, name, entries) {
  const lines = entries.map(([key, value]) => "  " + JSON.stringify(key) + ": " + JSON.stringify(value) + ",");
  writeFileSync(new URL(file, generated), "// Generated from the Figma SVG assets.\nexport const " + name + " = {\n" + lines.join("\n") + "\n};\n");
}

const records = read("assets/icons/index.json");
const aliases = { ...read("assets/icons/aliases.json"), ...read("assets/icons/roles.json") };
const paths = new Map();
const buckets = new Map();
for (const { path } of records) {
  const key = path.slice("assets/icons/".length, -4);
  if (paths.has(key)) throw Error("Duplicate icon " + key);
  paths.set(key, path);
  const [family, format, slug] = key.split("/");
  const bucket = family === "lucide" ? format + "-" + slug[0] : family;
  if (!buckets.has(bucket)) buckets.set(bucket, []);
  buckets.get(bucket).push([key, svgUrl(path)]);
}
for (const [alias, target] of Object.entries(aliases)) {
  if (!paths.has(target) || paths.has(alias)) throw Error("Invalid icon alias " + alias + " → " + target);
}
const imports = [];
const parts = [];
for (const [bucket, entries] of [...buckets].sort(([a], [b]) => a.localeCompare(b))) {
  // Keep individual modules small and avoid large TypeScript inferred literal declarations.
  const part = "part" + parts.length;
  writeMap("icons-" + bucket + ".ts", "icons", entries);
  imports.push('import { icons as ' + part + ' } from "./icons-' + bucket + '.js";');
  parts.push(part);
}
writeFileSync(new URL("icons.ts", generated), imports.join("\n") + "\nexport const icons = { " + parts.map(p => "..." + p).join(", ") + " };\n");
writeFileSync(new URL("icon-aliases.ts", generated), "export const iconAliases = " + JSON.stringify(aliases, null, 2) + " as const;\n");
writeMap("brand.ts", "brand", ["pixel-arrow", "hero-tile-idle", "hero-tile-active"].map(n => [n, svgUrl("assets/brand/" + n + ".svg")]));
const emptyVariants = read("components/ant-empty.json").components.find(c => c.name === "Empty Image").variants;
writeMap("empty-images.ts", "emptyImages", emptyVariants.map(({ values: { Type } }) =>
  [Type, svgUrl("assets/empty/" + Type + ".svg")]));
const glyphs = ["Square", "Grid", "Circle", "Triangle", "Line"].flatMap(face =>
  ["Solid", "Anchors"].map(view => face + "-" + view));
writeMap("glyphs.ts", "glyphs", glyphs.map(key => [key, svgUrl("assets/typography/" + key + ".svg")]));
generateNativeIconStyles({ root, paths, aliases });
