import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const { collection, variables } = JSON.parse(readFileSync(new URL("../tokens/icon-sizes.json", import.meta.url)));
const byId = new Map(variables.map(v => [v.id, v]));
const raw = v => v.valuesByMode[collection.defaultModeId];
export const iconSizeCss = new Map();
export const bencherIconSizes = { size: {}, chevron: {} };

for (const variable of variables) {
  const [group, key] = variable.name.split("/");
  const name = "icon-" + group + "-" + key.toLowerCase();
  assert.equal(variable.type, "FLOAT");
  assert.equal(variable.codeSyntax.WEB, "var(--ws-" + name + ")");
  assert.ok(!iconSizeCss.has(name));
  const value = raw(variable);
  const scale = group === "size" ? variable : byId.get(value.id);
  assert.ok(scale && scale.name === "size/" + raw(scale), variable.name);
  if (group !== "size") assert.equal(value.type, "VARIABLE_ALIAS");
  bencherIconSizes[group][key] = raw(scale);
  iconSizeCss.set(name, group === "size" ? value + "px" : scale.codeSyntax.WEB);
}
