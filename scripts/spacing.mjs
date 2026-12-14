import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { collections, variables } = JSON.parse(readFileSync(new URL("../tokens/spacing.json", import.meta.url)));
const byId = new Map(variables.map(v => [v.id, v]));
const modes = new Map(collections.map(c => [c.id, c.defaultModeId]));
const value = v => v.valuesByMode[modes.get(v.collection)];
const px = new Map();

export const bencherSpacing = {};
export const spacingCss = new Map();
for (const v of variables) {
  const [group, token, ...rest] = v.name.split("/");
  assert.ok(group && token && !rest.length && v.type === "FLOAT", v.name);
  const key = "spacing-" + group + "-" + token;
  assert.equal(v.codeSyntax.WEB, "var(--ws-" + key + ")");
  assert.ok(!spacingCss.has(key), "Duplicate spacing variable " + key);

  const raw = value(v);
  const scale = group === "scale" ? v : byId.get(raw.id);
  assert.ok(scale?.name.startsWith("scale/"), "Missing scale for " + v.name);
  const length = value(scale);
  assert.ok(Number.isFinite(length) && length >= 0 && scale.name === "scale/" + length, scale.name);
  if (v !== scale) assert.equal(raw.type, "VARIABLE_ALIAS");
  px.set(v.id, length);
  (bencherSpacing[group] ??= {})[token] = length;
  spacingCss.set(key, v === scale ? length + "px" : scale.codeSyntax.WEB);
}

// Page and Stretch share the gutter. Only Page owns the outer margin.
export function gridLength(grid, field) {
  const id = grid.boundVariables[field]?.id;
  const variable = byId.get(id);
  assert.ok(variable?.name.startsWith("grid/"), "Missing spacing binding for grid " + field);
  assert.equal(px.get(id), grid[field], "Grid and Spacing disagree on " + variable.name);
  return variable.codeSyntax.WEB;
}
