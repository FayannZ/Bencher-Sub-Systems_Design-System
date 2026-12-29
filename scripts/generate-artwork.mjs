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
const roles = read("assets/icons/roles.json");
const eager = new Set(Object.values(roles));
const aliases = { ...read("assets/icons/aliases.json"), ...roles };
const paths = new Map();
const buckets = new Map();
for (const { path } of records) {
  const key = path.slice("assets/icons/".length, -4);
  if (paths.has(key)) throw Error("Duplicate icon " + key);
  paths.set(key, path);
  const [family, format, slug] = key.split("/");
  const bucket = eager.has(key) ? "roles" : family === "lucide" ? format + "-" + slug[0] : family;
  if (!buckets.has(bucket)) buckets.set(bucket, []);
  buckets.get(bucket).push([key, svgUrl(path)]);
}
for (const [alias, target] of Object.entries(aliases)) {
  if (!paths.has(target) || paths.has(alias)) throw Error("Invalid icon alias " + alias + " → " + target);
}
const { domainIcons, fallback } = read("assets/icons/pixel-duotone/domain-icons.json");
function domainName(file) {
  const asset = "pixel-duotone/" + file.replace(/\.svg$/, "");
  if (!paths.has(asset)) throw Error("Unknown domain artwork " + file);
  return asset;
}
const domains = Object.fromEntries(Object.entries(domainIcons).map(([k, file]) => [k, domainName(file)]));
writeFileSync(new URL("domain-icons.ts", generated),
  "export const domainIcons = " + JSON.stringify(domains, null, 2) + " as const;\n" +
  "export const fallback = " + JSON.stringify(domainName(fallback)) + ";\n");
// Emit independent, pure named exports. A static import retains just the requested
// artwork. Dynamic lookups use the per-group map, SSR uses the synchronous index.
const imports = [], parts = [], loaders = [];
const named = ['import { createIcon, type NamedIcon } from "../IconBase.js";'];
const seen = new Set();
function exportName(asset) {
  const [family, format, slug] = asset.split("/");
  const source = family === "lucide" ? slug : asset;
  const name = source.split(/[^a-zA-Z0-9]+/).map(part => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  const suffix = family === "lucide" ? { outlined: "", solid: "Solid", duotone: "Duotone" }[format] : "";
  const result = name + suffix + "Icon";
  if (suffix === undefined || !/^[A-Za-z]\w*$/.test(result) || seen.has(result)) {
    throw Error("Invalid or duplicate icon export " + result + " for " + asset);
  }
  seen.add(result);
  return result;
}

// Keep existing generated import IDs stable when appending a new icon family.
const sortKey = key => key === "pixel-duotone" ? "zz-" + key : key;
for (const [bucket, entries] of [...buckets].sort(([a], [b]) => sortKey(a).localeCompare(sortKey(b)))) {
  const part = "part" + parts.length;
  const file = "./icons-" + bucket + ".js";
  const lines = [], map = [];
  named.push('import * as ' + part + ' from "' + file + '";');
  for (const [asset, url] of entries) {
    const name = exportName(asset);
    const key = JSON.stringify(asset);
    lines.push("export const " + name + ": string = " + JSON.stringify(url) + ";");
    named.push("export const " + name + ": NamedIcon = /* @__PURE__ */ createIcon(" + key + ", " + part + "." + name + ");");
    map.push("  " + key + ": " + name + ",");
  }
  lines.push("export const icons = {", ...map, "};", "");
  writeFileSync(new URL("icons-" + bucket + ".ts", generated), lines.join("\n"));
  imports.push('import { icons as ' + part + ' } from "' + file + '";');
  parts.push(part);
  if (bucket !== "roles") loaders.push('  "' + bucket + '": () => import("' + file + '").then(m => m.icons),');
}
writeFileSync(new URL("icons.ts", generated), imports.join("\n") + "\nexport const icons = { " + parts.map(p => "..." + p).join(", ") + " };\nexport type Asset = keyof typeof icons;\n");
writeFileSync(new URL("named-icons.ts", generated), 'export type { NamedIconProps } from "../IconBase.js";\n' + named.join("\n") + "\n");
writeFileSync(new URL("icon-loaders.ts", generated), [
  'export const loaders: Record<string, () => Promise<Record<string, string>>> = {',
  ...loaders, '};', '',
].join("\n"));
writeFileSync(new URL("icon-aliases.ts", generated), "export const iconAliases = " + JSON.stringify(aliases, null, 2) + " as const;\n");
writeMap("brand.ts", "brand", ["pixel-arrow", "pixel-bar", "hero-tile-idle", "hero-tile-active"].map(n => [n, svgUrl("assets/brand/" + n + ".svg")]));
const emptyVariants = read("components/ant-empty.json").components.find(c => c.name === "Empty Image").variants;
writeMap("empty-images.ts", "emptyImages", emptyVariants.map(({ values: { Type } }) =>
  [Type, svgUrl("assets/empty/" + Type + ".svg")]));
const glyphs = ["Square", "Grid", "Circle", "Triangle", "Line"].flatMap(face =>
  ["Solid", "Anchors"].map(view => face + "-" + view));
writeMap("glyphs.ts", "glyphs", glyphs.map(key => [key, svgUrl("assets/typography/" + key + ".svg")]));
generateNativeIconStyles({ root, paths, aliases });
