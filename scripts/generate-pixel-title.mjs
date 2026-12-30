// Keep the local Figma helper on the product's exact language segmentation.
// Edit the UI in tools/pixel-title.html, then regenerate the marked script with this file.
import { readFileSync, writeFileSync } from "node:fs";
import { transformSync } from "esbuild";

function section(source, start, end) {
  const text = readFileSync(new URL("../src/" + source, import.meta.url), "utf8");
  const head = text.indexOf(start);
  const tail = text.indexOf(end, head);
  if (head < 0 || tail < 0) throw Error("Review " + source + " before generating the title tool");
  return text.slice(head, tail).replaceAll("export function ", "function ");
}

const source = section("Typography.tsx", "export function dataRuns", "export const NumericText") +
  section("PixelPageTitle.tsx", "function measureTitle", "export interface PixelPageTitleProps");
const { code } = transformSync(source, { loader: "tsx", target: "es2020", jsxFactory: "makeRun", charset: "utf8" });
const url = new URL("../tools/pixel-title.html", import.meta.url);
const html = readFileSync(url, "utf8");
const block = /<script id="product-logic">[\s\S]*?<\/script>/;
if (!block.test(html)) throw Error("Missing generated product-logic block");
const next = html.replace(block, () => '<script id="product-logic">\n' + code + '</script>');
if (process.argv.includes("--check")) {
  if (html !== next) throw Error("Run node scripts/generate-pixel-title.mjs to update the local tool");
} else {
  writeFileSync(url, next);
}
