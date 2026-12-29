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
const brand = JSON.parse(readFileSync(new URL("../tokens/brand.json", import.meta.url)));
const table = JSON.parse(readFileSync(new URL("../tokens/table.json", import.meta.url)));
const workspace = JSON.parse(readFileSync(new URL("../tokens/workspace.json", import.meta.url)));
const card = JSON.parse(readFileSync(new URL("../tokens/card.json", import.meta.url)));
function color(variable, mode) {
  const { modeId } = brand.collection.modes.find(m => m.name === mode);
  const raw = variable.valuesByMode[modeId] ?? variable.valuesByMode[workspace.collection.defaultModeId];
  if (raw.type === "VARIABLE_ALIAS") return color([...brand.variables, ...workspace.variables].find(v => v.id === raw.id), mode);
  return new FastColor({ r: Math.round(raw.r * 255), g: Math.round(raw.g * 255), b: Math.round(raw.b * 255), a: raw.a }).toHexString();
}
function resolve(name, mode) {
  if (name === "colorOnPrimary") return color(brand.variables.find(v => v.name === name), mode);
  const raw = definitions.get(name)[mode];
  if (typeof raw === "object") return new FastColor(raw.color).setA(parseFloat(raw.opacity) / 100).toHexString();
  return definitions.has(raw) || raw === "colorOnPrimary" ? resolve(raw, mode) : raw;
}
function compare(actual, expected, name) {
  if (typeof actual === "number") {
    const numeric = Number(String(expected).replace(/ px$/, "")) / (name === "opacityLoading" || name === "opacityImage" ? 100 : 1);
    assert.ok(Math.abs(actual - numeric) < 0.000001, name + ": " + actual + " vs " + numeric);
  } else if (typeof actual === "boolean") {
    assert.equal(String(actual), expected, name);
  } else if (name === "fontFamily" || name === "fontFamilyCode") {
    assert.equal(actual, expected.split(" / ").map(f => JSON.stringify(f)).join(", ") + ", sans-serif", name);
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
      if (name === "Button/fontWeightLGChinese") {
        const css = readFileSync(new URL("../styles/bencher.css", import.meta.url), "utf8");
        assert.equal(Number(resolve(name, mode)), 500);
        assert.ok(css.includes("--bencher-Button-fontWeightLGChinese: var(--bencher-fontWeight-Medium);"));
        assert.ok(css.includes("--bencher-fontWeight-Medium: " + resolve(name, mode) + ";"));
        assert.equal(config.components.Button.fontWeightLGChinese, undefined);
        continue;
      }
      if (name === "Button/groupBorderColor") continue; // Internal to deprecated Button.Group
      const [family, field] = name.split("/");
      if (name === "Typography/codeBorderRadius") {
        assert.equal(resolve(name, mode), resolve("borderRadiusXS", mode));
        continue;
      }
      if (family === "Card" && (!Object.hasOwn(config.components.Card, field) || field.startsWith("borderRadius"))) {
        compareCard(field, mode, resolve(name, mode));
        continue;
      }
      const component = ({ AutoComplete: "Select", TimePicker: "DatePicker" })[family] ?? family;
      const key = field === "circleTextFontSize 2" ? "circleIconFontSize" : field;
      const local = table.variables.find(v => v.name === name);
      if (local) {
        const c = local.valuesByMode[table.collection.modes.find(m => m.name === mode).modeId];
        const expected = c.type === "VARIABLE_ALIAS" ? resolve("colorBorderSecondary", mode)
          : new FastColor({ r: Math.round(c.r * 255), g: Math.round(c.g * 255), b: Math.round(c.b * 255), a: c.a }).toHexString();
        compare(config.components.Table[key], expected, name);
        continue;
      }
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

function compareCard(field, mode, expected) {
  const suffix = field.endsWith("SM") ? "sm" : field.endsWith("LG") ? "lg" : "md";
  const key = field.replace(/(SM|LG)$/, "");
  if (key === "shadow" || key === "shadowHover") {
    assert.equal(expected, "Card/" + suffix + "/" + (key === "shadow" ? "default" : "hover"));
    assert.equal(card.styles.find(s => s.name === expected).effects.length, 2);
    return;
  }
  const variable = {
    bodyPadding: "padding/lg", headerPadding: "padding/lg", headerFontSize: "header/font-size/lg",
    headerHeight: "header/height/lg", borderRadius: "radius/" + suffix, innerHeaderBg: "surface/inner-header",
    surfaceBg: "surface/base", borderColor: "stroke/border", dividerColor: "stroke/divider", borderWidth: "border/width",
    titleColor: "text/title", bodyColor: "text/body", actionColor: "action/default", actionHoverColor: "action/active",
    shadowContact: "shadow/default/contact", shadowAmbient: "shadow/default/ambient",
    shadowHoverContact: "shadow/hover/contact", shadowHoverAmbient: "shadow/hover/ambient",
  }[key];
  const v = card.variables.find(v => v.name === variable);
  assert.ok(v, "Unmapped Card field " + field);
  const raw = v.valuesByMode[card.collection.modes.find(m => m.name === mode).modeId];
  if (raw.type === "VARIABLE_ALIAS") {
    if (v.type === "COLOR") return compare(color(brand.variables.find(b => b.id === raw.id), mode), expected, field);
    const sets = ["radius", "spacing"].map(file => JSON.parse(readFileSync(new URL("../tokens/" + file + ".json", import.meta.url))));
    const target = sets.flatMap(s => s.variables).find(t => t.id === raw.id);
    assert.equal(Object.values(target.valuesByMode)[0], parseFloat(expected), field);
  } else if (v.type === "FLOAT") assert.equal(raw, parseFloat(expected), field);
  else {
    const [hex, alpha] = expected.split(/\s+·\s+/);
    const rgb = [raw.r, raw.g, raw.b].map(x => Math.round(x * 255));
    assert.deepEqual(rgb, hex.slice(1).match(/../g).map(x => parseInt(x, 16)), field);
    assert.ok(Math.abs(raw.a - (alpha ? parseFloat(alpha) / 100 : 1)) < 0.00001, field);
  }
}

test("brand swatches and aliases resolve independently in each Figma mode", () => {
  for (const mode of ["Light", "Dark"]) {
    for (const v of brand.variables) {
      if (definitions.has(v.name)) compare(resolve(v.name, mode), color(v, mode), mode + " " + v.name);
    }
    const swatch = name => color(brand.variables.find(v => v.name === name), mode);
    assert.equal(swatch("identity/blue"), "#1769ff");
    assert.equal(swatch("colorPrimary"), mode === "Dark" ? "#8bb4ff" : "#1769ff");
    assert.equal(swatch("colorOnPrimary"), mode === "Dark" ? "#101826" : "#ffffff");
  }
});

test("published brand variables and type classes match all Figma brand modes and text styles", () => {
  const json = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url)));
  const { variables, collection } = json("tokens/brand.json");
  const css = readFileSync(new URL("../styles/bencher.css", import.meta.url), "utf8");
  for (const [index, { modeId }] of collection.modes.entries()) {
    const blockCss = css.split('[data-bencher-theme="dark"]')[index];
    const properties = new Map([...blockCss.matchAll(/(--[\w-]+): ([^;]+);/g)].map(match => match.slice(1)));
    const published = [...variables, ...workspace.variables, ...json("tokens/card.json").variables, ...json("tokens/typography.json").variables];
    const key = name => published.find(v => v.name === name)?.codeSyntax.WEB?.match(/^var\((--[\w-]+)\)$/)?.[1]
      ?? "--bencher-" + name.replaceAll("/", "-");
    for (const variable of variables) {
      const value = variable.valuesByMode[modeId];
      const actual = properties.get(key(variable.name));
      if (variable.codeSyntax.WEB) assert.equal(variable.codeSyntax.WEB, "var(" + key(variable.name) + ")");
      if (value.type === "VARIABLE_ALIAS") {
        assert.equal(actual, "var(" + key(published.find(v => v.id === value.id).name) + ")");
      } else if (variable.type === "COLOR") {
        const color = new FastColor({ r: Math.round(value.r * 255), g: Math.round(value.g * 255), b: Math.round(value.b * 255), a: value.a });
        assert.equal(new FastColor(actual).toHexString(), color.toHexString(), variable.name);
      } else {
        const unit = variable.name.endsWith("-ms") ? "ms" : variable.name === "hero/trail-limit" ? "" : "px";
        assert.equal(actual, value + unit, variable.name);
      }
    }
    const typography = json("tokens/typography.json").variables;
    for (const v of typography) {
      const value = Object.values(v.valuesByMode)[0];
      const target = value.type === "VARIABLE_ALIAS" && [...variables, ...typography].find(t => t.id === value.id);
      const unit = /^(fontSize|lineHeight)\//.test(v.name) ? "px" : "";
      const expected = target ? "var(" + key(target.name) + ")" : JSON.stringify(value) + unit;
      assert.equal(properties.get(key(v.name)), expected, v.name);
    }
    function resolve(name, seen = []) {
      assert.ok(!seen.includes(name), "Circular variable " + name);
      const value = properties.get(name);
      assert.ok(value, name);
      return value.replace(/var\((--[\w-]+)\)/g, (_, ref) => resolve(ref, [...seen, name]));
    }
    for (const style of json("typography/styles.json")) {
      const name = style.name.replace(/^(?:Brand\/|Bencher\/(?=Numeric\/|Marketing\/|Button\/))/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const start = css.indexOf(".bencher-" + name + " {");
      assert.ok(start >= 0, style.name);
      const block = css.slice(start, css.indexOf("}", start)).replace(/var\((--[\w-]+)\)/g, (_, key) => resolve(key));
      const family = style.fontName.family === "Geist Pixel" ? "Geist Pixel " + style.fontName.style : style.fontName.family;
      for (const attr of [
        'font-family: "' + family + '"', "font-size: " + style.fontSize + "px;",
        "font-weight: " + (style.fontName.variationSettings?.wght ?? (style.fontName.style === "Bold" ? 700 : 400)) + ";",
        "line-height: " + style.lineHeight.value + "px;", "letter-spacing: " + style.letterSpacing.value / 100 + "em;",
      ]) assert.ok(block.includes(attr), style.name + " " + attr);
    }
  }
});

test("Alert surfaces share the local 8px radius across sizes, descriptions and banners", () => {
  const load = file => JSON.parse(readFileSync(new URL("../" + file + ".json", import.meta.url)));
  const { collection, variables } = load("tokens/radius");
  const radius = variables.find(v => v.name === "Alert/borderRadius");
  assert.equal(radius.valuesByMode[collection.defaultModeId], 8);
  assert.equal(radius.codeSyntax.WEB, "var(--ws-alert-border-radius)");
  for (const theme of [bencherTheme, bencherDarkTheme]) {
    assert.equal(theme.components.Alert.borderRadiusLG, 8);
  }
  const check = (source, nodes) => {
    for (const node of nodes) {
      const style = source.styles[node.style];
      assert.equal(style.cornerRadius, 8, node.id);
      for (const key of ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"]) {
        assert.equal(style[key], 8, node.id + " " + key);
        assert.equal(style.boundVariables[key].id, radius.id, node.id + " " + key);
      }
    }
  };
  const catalog = load("components/ant-alert");
  const alert = catalog.components.find(c => c.name === "Alert");
  assert.equal(alert.variants.length, 24);
  check(catalog, alert.variants);
  const page = load("figma/nodes/ant-alert");
  const variants = page.layers.filter(n => n.parent === alert.id);
  assert.deepEqual(variants.map(v => v.id), alert.variants.map(v => v.id));
  check(page, variants);
  const overview = load("figma/nodes/ant-components-overview");
  const instances = overview.layers.filter(n => n.id === "2:22246" || n.id === "I2:22293;2:22246");
  assert.equal(instances.length, 2);
  check(overview, instances);
});
