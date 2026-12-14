import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { FastColor } from "@ant-design/fast-color";
import { theme as antd } from "antd";
import { bencherTheme, bencherDarkTheme } from "@bencher/design-system/theme";
import { metrics } from "../scripts/component-metrics.mjs";

const rows = name => JSON.parse(readFileSync(new URL("../tokens/ant-v6/" + name + ".json", import.meta.url))).groups.flatMap(g => g.rows);
const globals = ["colors", "seed", "map", "alias"].flatMap(rows);
const components = rows("components");
const definitions = new Map([...globals, ...components].map(row => [row.name, row.values]));
function resolve(name, mode) {
  const raw = definitions.get(name)[mode];
  if (typeof raw === "object") return new FastColor(raw.color).setA(parseFloat(raw.opacity) / 100).toHexString();
  return definitions.has(raw) ? resolve(raw, mode) : raw;
}
function compare(actual, expected, name) {
  if (typeof actual === "number") {
    const numeric = Number(expected) / (name === "opacityLoading" || name === "opacityImage" ? 100 : 1);
    assert.ok(Math.abs(actual - numeric) < 0.000001, name + ": " + actual + " vs " + numeric);
  } else if (typeof actual === "boolean") {
    assert.equal(String(actual), expected, name);
  } else if (name === "fontFamily" || name === "fontFamilyCode") {
    assert.equal(actual.split(",")[0].replaceAll('"', ""), expected, name);
  } else if (/^(?:#|rgba?\(|transparent$)/.test(expected)) {
    assert.equal(new FastColor(actual).toHexString(), new FastColor(expected).toHexString(), name);
  } else {
    assert.equal(actual, expected, name);
  }
}

for (const [mode, config] of [["Light", bencherTheme], ["Dark", bencherDarkTheme]]) {
  test(mode + " public theme matches the Figma tables and measured component variants", () => {
    const native = antd.getDesignToken(config);
    for (const { name } of globals) {
      if (name in native) compare(native[name], resolve(name, mode), name);
    }
    for (const { name } of components) {
      if (name === "Button/groupBorderColor") continue; // Internal to deprecated Button.Group
      const [family, field] = name.split("/");
      const component = ({ AutoComplete: "Select", TimePicker: "DatePicker" })[family] ?? family;
      const key = field === "circleTextFontSize 2" ? "circleIconFontSize" : field;
      compare(config.components[component][key], metrics[component]?.[key] ?? resolve(name, mode), name);
    }
    for (const [component, values] of Object.entries(metrics)) {
      for (const [key, expected] of Object.entries(values)) assert.equal(config.components[component][key], expected, component + "." + key);
    }
    assert.equal(native.colorBorderDisabled, native.colorBorder);
    // The Figma table aliases onlyIconSizeSM to body copy. Preserve the smaller
    // global body token independently of the icon frame in the Button variant.
    assert.equal(native.fontSizeSM, Number(resolve("fontSizeSM", mode)));
    const css = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");
    for (const [cssSuffix, suffix] of [["-sm", "SM"], ["", ""], ["-lg", "LG"]]) {
      const token = config.components.Button["onlyIconSize" + suffix];
      assert.ok(css.includes("--ws-button-only-icon-size" + cssSuffix + ": " + token + "px;"));
    }
  });
}

test("brand aliases resolve to the same primary in both Figma theme tables", () => {
  const { variables, collection } = JSON.parse(readFileSync(new URL("../tokens/brand.json", import.meta.url)));
  const byId = new Map(variables.map(v => [v.id, v]));
  const value = v => v.valuesByMode[collection.defaultModeId];
  const base = variables.find(v => v.name === "identity/blue");
  const { r, g, b } = value(base);
  const primary = new FastColor({ r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) });
  const aliases = new Set();
  for (const variable of variables) {
    let current = variable;
    const seen = new Set();
    while (value(current).type === "VARIABLE_ALIAS") {
      assert.ok(!seen.has(current.id), "Circular brand alias " + variable.name);
      seen.add(current.id);
      current = byId.get(value(current).id);
      assert.ok(current, "Missing brand alias target " + variable.name);
    }
    if (current !== base) continue;
    aliases.add(variable.name);
    if (!definitions.has(variable.name)) continue;
    for (const mode of ["Light", "Dark"]) {
      compare(resolve(variable.name, mode), primary.toHexString(), mode + " " + variable.name);
    }
  }
  for (const name of ["colorPrimaryBase", "colorPrimary", "colorPrimaryText", "colorLink", "blue/6"]) {
    assert.ok(aliases.has(name), name + " must follow identity/blue");
  }
});

test("published brand variables and type classes match all Figma brand modes and text styles", () => {
  const json = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url)));
  const { variables, collection } = json("tokens/brand.json");
  const css = readFileSync(new URL("../styles/bencher.css", import.meta.url), "utf8");
  const properties = new Map([...css.matchAll(/(--bencher-[\w-]+): ([^;]+);/g)].map(match => match.slice(1)));
  const key = name => "--bencher-" + name.replaceAll("/", "-");
  for (const variable of variables) {
    const value = variable.valuesByMode[collection.defaultModeId];
    const actual = properties.get(key(variable.name));
    if (variable.codeSyntax.WEB) assert.equal(variable.codeSyntax.WEB, "var(" + key(variable.name) + ")");
    if (value.type === "VARIABLE_ALIAS") {
      assert.equal(actual, "var(" + key(variables.find(v => v.id === value.id).name) + ")");
    } else if (variable.type === "COLOR") {
      const color = new FastColor({ r: Math.round(value.r * 255), g: Math.round(value.g * 255), b: Math.round(value.b * 255), a: value.a });
      assert.equal(actual, color.toHexString(), variable.name);
    } else {
      const unit = variable.name.endsWith("-ms") ? "ms" : variable.name === "hero/trail-limit" ? "" : "px";
      assert.equal(actual, value + unit, variable.name);
    }
  }
  for (const style of json("typography/styles.json")) {
    const name = style.name.replace(/^Brand\//, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const start = css.indexOf(".bencher-" + name + " {");
    assert.ok(start >= 0, style.name);
    const block = css.slice(start, css.indexOf("}", start)).replace(/var\((--[\w-]+)\)/g, (_, key) => properties.get(key));
    for (const attr of [
      'font-family: "' + style.fontName.family + '"', "font-size: " + style.fontSize + "px;",
      "font-weight: " + (style.fontName.variationSettings?.wght ?? (style.fontName.style === "Bold" ? 700 : 400)) + ";",
      "line-height: " + style.lineHeight.value + "px;", "letter-spacing: " + style.letterSpacing.value / 100 + "em;",
    ]) assert.ok(block.includes(attr), style.name + " " + attr);
  }
});
