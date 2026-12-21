import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = file => JSON.parse(readFileSync(new URL("../" + file, import.meta.url), "utf8"));
const { pageId, styles } = read("tokens/effects.json");
const page = read("figma/pages.json").pages.find(p => p.id === pageId);
assert.ok(page, "Missing effect specimen page " + pageId);
const snapshot = read(page.nodeSnapshot);

function rgba({ r, g, b }, alpha) {
  const rgb = [r, g, b].map(v => Math.round(v * 255));
  return `rgba(${rgb.join(", ")}, ${Number(alpha.toFixed(6))})`;
}

function shadowValue(effects) {
  // Figma's CSS export places the last paint first in the box-shadow list.
  return [...effects].reverse().map(({ type, offset, radius, spread, color, blendMode }) => {
    assert.equal(type, "DROP_SHADOW");
    assert.equal(blendMode, "NORMAL");
    return `${offset.x}px ${offset.y}px ${radius}px ${spread}px ${rgba(color, color.a)}`;
  }).join(", ");
}

function blurValue(effects, sample) {
  assert.equal(effects.length, 1);
  const [effect] = effects;
  assert.equal(effect.blurType, "NORMAL");
  if (effect.radius === 0) {
    // "none" shows the unfiltered image without adding a tint.
    return { backdropFilter: "none", backgroundColor: "transparent" };
  }
  assert.equal(effect.type, "BACKGROUND_BLUR");
  // Match Figma's CSS export (e.g. a panel value of 8 maps to blur(4px)).
  const backdropFilter = `blur(${effect.radius / 2}px)`;
  const fills = sample.fills.filter(fill => fill.visible);
  assert.equal(fills.length, 1);
  assert.equal(fills[0].type, "SOLID");
  return { backdropFilter, backgroundColor: rgba(fills[0].color, fills[0].opacity) };
}

export const bencherEffects = {
  light: { shadow: {}, blur: {} },
  dark: { shadow: {}, blur: {} },
};
for (const { id, name, effects } of styles) {
  const match = /^(Shadow|Blur)\/(Light|Dark)\/([a-z]+(?:-[a-z]+)*)$/.exec(name);
  assert.ok(match, "Unknown effect " + name);
  const [, family, mode, level] = match;
  const group = bencherEffects[mode.toLowerCase()][family.toLowerCase()];
  assert.ok(!Object.hasOwn(group, level), "Duplicate effect " + name);
  const specimens = snapshot.layers.filter(node =>
    snapshot.styles[node.style].effectStyleId === id && (node.name === name || node.name === name + " · 样例"));
  assert.equal(specimens.length, 1, "Expected one named sample for " + name);
  const sample = snapshot.styles[specimens[0].style];
  assert.deepEqual(sample.effects, effects, "Detached effect " + name);
  const visible = effects.filter(effect => effect.visible);
  assert.ok(visible.length, "No visible effect for " + name);
  group[level] = family === "Shadow" ? shadowValue(visible) : blurValue(visible, sample);
}
for (const family of ["shadow", "blur"]) {
  assert.deepEqual(Object.keys(bencherEffects.light[family]).sort(), Object.keys(bencherEffects.dark[family]).sort());
}
