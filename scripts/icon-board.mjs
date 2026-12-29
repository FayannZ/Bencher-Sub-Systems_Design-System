import assert from "node:assert/strict";
import { readFileSync, writeFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const board = fileURLToPath(new URL("../boards/ant-icon.svg", import.meta.url));
const read = file => JSON.parse(readFileSync(new URL("../" + file, import.meta.url)));
const labelStyle = '<style>.bencher-icon-label{fill:black;text-anchor:middle;font-family:Inter;' +
  'font-family:var(--bencher-fontFamily-English,Inter);font-size:11px;font-weight:400;text-rendering:geometricPrecision}</style>';
const textPattern = /<text data-figma-id="([^"]+)"[^>]*>(.*?)<\/text>/g;

export function labelBoxes() {
  const { layers, styles } = read("figma/nodes/ant-icon.json");
  const catalog = new Map(read("assets/icons/index.json").filter(n => n.id && n.category === "Lucide Extended").map(n => [n.id, n]));
  const font = read("tokens/typography.json").variables.find(v => v.name === "fontFamily/English");
  const positions = new Map(), siblings = new Map(), boxes = new Map();
  for (const n of layers) {
    const parent = positions.get(n.parent) ?? { x: 0, y: 0 };
    const x = parent.x + n.transform[0][2], y = parent.y + n.transform[1][2];
    positions.set(n.id, { x, y });
    const prev = siblings.get(n.parent);
    siblings.set(n.parent, n);
    if (n.type !== "TEXT" || !n.name.startsWith("Label/")) continue;
    const icon = catalog.get(prev?.id);
    assert.ok(icon && icon.name === n.text && n.text === n.name.slice(6), n.id);
    assert.equal(positions.get(icon.id).x + prev.width / 2, x + n.width / 2, n.id);
    assert.equal(y - positions.get(icon.id).y - prev.height, 7, n.id);
    assert.equal(n.runs.length, 1, n.id);
    const style = styles[n.runs[0].style];
    assert.equal(style.boundVariables.fontFamily.id, font.id, n.id);
    assert.deepEqual([style.fontName.family, style.fontName.style, style.fontSize], ["Inter", "Regular", 11], n.id);
    assert.ok(n.visible && /^[a-z0-9-]+$/.test(n.text) && n.width === 138 && [13, 26].includes(n.height), n.id);
    boxes.set(n.id, { ...n, x, y });
    catalog.delete(icon.id);
  }
  assert.equal(catalog.size, 0, "Every source icon needs one matching label");
  return boxes;
}

// Use Figma's actual line breaks. Never infer them from character counts.
function getLines(svg, boxes) {
  const lines = new Map();
  for (const [, id, body] of svg.matchAll(textPattern)) {
    if (!boxes.has(id)) continue;
    const n = boxes.get(id);
    const parts = [...body.matchAll(/<tspan [^>]*>([^<]+)<\/tspan>/g)].map(m => m[1]);
    assert.equal(parts.join(""), n.text, id);
    assert.equal(parts.length * 13, n.height, id);
    assert.ok(!lines.has(id), "Duplicate label " + id);
    lines.set(id, parts);
  }
  assert.equal(lines.size, boxes.size, "Incomplete Figma text export");
  return lines;
}

function textNode(n, parts) {
  const spans = parts.map((s, i) => '<tspan x="' + (n.x + n.width / 2) + '" y="' +
    (n.y + 10.5 + i * 13) + '">' + s + '</tspan>').join("");
  return '<text data-figma-id="' + n.id + '" class="bencher-icon-label">' + spans + '</text>';
}

export function checkBoard() {
  assert.ok(statSync(board).size < 10 * 1024 ** 2, "Icon board exceeds 10 MiB");
  const svg = readFileSync(board, "utf8");
  assert.equal(svg.split(labelStyle).length, 2, "Missing or duplicate label style");
  assert.match(svg, /@font-face.*font-family: ['"]Inter['"].*data:font\/woff2;base64,/);
  const boxes = labelBoxes(), lines = getLines(svg, boxes);
  for (const [whole, id] of svg.matchAll(textPattern)) {
    if (boxes.has(id)) assert.equal(whole, textNode(boxes.get(id), lines.get(id)), id);
  }
  return boxes.size;
}

// Rebuild an outlined board only when the text export and reference bounds
// identify one unambiguous replacement per label. Preserve every other byte.
function restoreLabels(file) {
  const boxes = labelBoxes(), lines = getLines(readFileSync(file, "utf8"), boxes);
  const rows = new Map();
  for (const n of boxes.values()) {
    for (let j = n.y; j <= n.y + n.height; j++) {
      if (!rows.has(j)) rows.set(j, []);
      rows.get(j).push(n);
    }
  }
  const replaced = new Set();
  const out = readFileSync(board, "utf8").split("\n").map(line => {
    const path = /^<path d="M([\d.]+) ([\d.]+)[^"]*" fill="black"\/>$/.exec(line);
    if (!path) return line;
    const x = Number(path[1]), y = Number(path[2]);
    const n = rows.get(Math.floor(y))?.find(n => x >= n.x && x <= n.x + n.width);
    if (!n) return line;
    assert.ok(!replaced.has(n.id), "Ambiguous path at " + n.id);
    replaced.add(n.id);
    return textNode(n, lines.get(n.id));
  });
  assert.equal(replaced.size, boxes.size, "Incomplete path match. Keep the original board.");
  const root = out.findIndex(line => /^<svg [^>]+>$/.test(line));
  assert.ok(root >= 0 && !out.includes(labelStyle), "Expected a fresh outlined board");
  out.splice(root + 1, 0, labelStyle);
  writeFileSync(board, out.join("\n"));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv[2]) restoreLabels(process.argv[2]);
  console.log(checkBoard(), "icon labels verified");
}
