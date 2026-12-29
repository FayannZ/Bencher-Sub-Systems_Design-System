import { readFileSync } from "node:fs";

const read = path => JSON.parse(readFileSync(new URL("../" + path + ".json", import.meta.url)));
const brand = read("tokens/brand");
const card = read("tokens/card");
const fonts = read("tokens/typography");
const radius = read("tokens/radius");
const spacing = read("tokens/spacing");
const workspace = read("tokens/workspace");
const variables = new Map();
for (const set of [brand, card, fonts, radius, spacing, workspace]) {
  for (const v of set.variables) {
    const collection = set.collection ?? set.collections.find(c => c.id === v.collection);
    variables.set(v.id, { ...v, collection });
  }
}

function raw(v, mode) {
  const { modes, defaultModeId } = variables.get(v.id).collection;
  const key = modes.find(m => m.name === mode)?.modeId ?? defaultModeId;
  return v.valuesByMode[key];
}
function color(c) {
  const rgb = [c.r, c.g, c.b].map(n => Math.round(n * 255));
  return c.a === 1 ? "#" + rgb.map(n => n.toString(16).padStart(2, "0")).join("") :
    "rgba(" + rgb.join(", ") + ", " + Number(c.a.toFixed(5)) + ")";
}
function resolve(v, mode, path = []) {
  if (path.includes(v.id)) throw Error("Circular Figma variable " + v.name);
  const value = raw(v, mode);
  if (value.type === "VARIABLE_ALIAS") return resolve(variables.get(value.id), mode, [...path, v.id]);
  return v.type === "COLOR" ? color(value) : value;
}
function name(v) {
  // Figma reuses --rail-width for two different states. Give each atom a stable name.
  if (v.name.startsWith("rail/")) return "--ws-" + v.name.replace("/", "-");
  const radiusKey = { borderRadiusXL: "xl", borderRadiusXXL: "xxl" }[v.name];
  if (radiusKey) return "--ws-radius-" + radiusKey;
  return v.codeSyntax.WEB?.match(/^var\((--[\w-]+)\)$/)?.[1] ?? "--bencher-" + v.name.replaceAll("/", "-");
}
function ref(id) {
  return "var(" + name(variables.get(id)) + ")";
}
function cssValue(v, mode) {
  const value = raw(v, mode);
  if (value.type === "VARIABLE_ALIAS") return ref(value.id);
  if (v.type === "COLOR") return color(value);
  if (v.type === "STRING") return JSON.stringify(value);
  if (v.name.startsWith("fontWeight/") || v.name === "filterRow/minCount") return String(value);
  const unit = v.name.endsWith("-ms") ? "ms" : v.name === "hero/trail-limit" ? "" : "px";
  return value + unit;
}
export const alertRadius = resolve(radius.variables.find(v => v.name === "Alert/borderRadius"));
export const buttonRadius = resolve(radius.variables.find(v => v.name === "Button/borderRadiusLG"));
export const brandValue = (key, mode) => resolve(brand.variables.find(v => v.name === key), mode);
export const cardValue = (key, mode) => resolve(card.variables.find(v => v.name === key), mode);
export const workspaceValue = key => resolve(workspace.variables.find(v => v.name === key), "Light");
const families = ["English", "Chinese"].map(lang => resolve(fonts.variables.find(v => v.name === "fontFamily/" + lang)));
export const fontStack = families.map(f => JSON.stringify(f)).join(", ") + ", sans-serif";

function theme(mode) {
  const selector = mode === "Dark" ? '[data-bencher-theme="dark"]' : ':root, [data-bencher-theme="light"]';
  const lines = [];
  for (const v of [...brand.variables, ...fonts.variables, ...card.variables, ...workspace.variables,
    ...radius.variables.filter(v => ["borderRadiusMD", "Select/borderRadius", "Menu/itemBorderRadius", "Alert/borderRadius"].includes(v.name))]) {
    resolve(v, mode);
    lines.push("  " + name(v) + ": " + cssValue(v, mode) + ";");
    // Preserve the publisher's semantic name as well as Figma's WEB syntax.
    const stable = "--bencher-" + v.name.replaceAll("/", "-");
    if (stable !== name(v) && (brand.variables.includes(v) || fonts.variables.includes(v)))
      lines.push("  " + stable + ": " + ref(v.id) + ";");
  }
  lines.push("  --ws-button-radius-lg: " + buttonRadius + "px;");
  for (const v of fonts.variables.filter(v => v.name.startsWith("fontStyle/Marketing/"))) {
    const face = resolve(v, mode);
    const family = resolve(fonts.variables.find(f => f.name === "fontFamily/Marketing"), mode);
    lines.push("  --bencher-fontFamily-Marketing-" + face + ": " + JSON.stringify(family + " " + face) + ";");
  }
  // Each nested theme must also re-resolve aliases and shadow colors locally.
  for (const style of card.styles) {
    const layers = style.effects.filter(e => e.visible).reverse().map(e => {
      const lengths = [e.offset.x, e.offset.y, e.radius, e.spread].map(n => n + "px").join(" ");
      return lengths + " " + ref(e.boundVariables.color.id);
    });
    lines.push("  --ws-" + style.name.toLowerCase().replaceAll("/", "-") + ": " + layers.join(", ") + ";");
  }
  return selector + " {\n" + lines.join("\n") + "\n}";
}
function textClass(s) {
  const cls = s.name.replace(/^(?:Brand\/|Bencher\/(?=Numeric\/|Marketing\/|Button\/))/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const family = variables.get(s.boundVariables.fontFamily.id);
  if (resolve(family) !== s.fontName.family) throw Error("Font binding mismatch " + s.name);
  const binding = field => variables.get(s.boundVariables[field]?.id);
  const face = binding("fontStyle");
  const weight = binding("fontWeight");
  if (face && resolve(face) !== s.fontName.style) throw Error("Invalid marketing style " + s.name);
  const font = face ? "var(--bencher-fontFamily-Marketing-" + resolve(face) + ")" : ref(family.id);
  const fallback = families.filter(f => f !== s.fontName.family).map(f => JSON.stringify(f)).join(", ");
  const value = s.fontName.variationSettings?.wght ?? (s.fontName.style === "Bold" ? 700 : 400);
  if (weight && resolve(weight) !== value) throw Error("Invalid weight " + s.name);
  const length = (field, value) => variables.has(s.boundVariables[field]?.id) ? ref(s.boundVariables[field].id) : value + "px";
  return [
    // Retain the former public class for clients using the previous Figma style name.
    ...(cls === "button-large-medium-cjk" ? [".bencher-button-large-semibold-cjk,"] : []),
    ".bencher-" + cls + " {",
    "  font-family: " + font + ", " + fallback + ", sans-serif;",
    "  font-weight: " + (weight ? ref(weight.id) : value) + ";",
    "  font-size: " + length("fontSize", s.fontSize) + ";",
    "  line-height: " + length("lineHeight", s.lineHeight.value) + ";",
    "  letter-spacing: " + s.letterSpacing.value / 100 + "em;",
    "}",
  ].join("\n");
}
export const libraryCss = [
  "/* Generated from Bencher variables, Card effects and local text styles. */",
  theme("Light"), theme("Dark"), ...read("typography/styles").map(textClass),
].join("\n\n") + "\n";
