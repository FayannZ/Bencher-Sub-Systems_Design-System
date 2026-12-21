import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { theme as antd } from "antd";
import { bencherDarkTheme, bencherTheme } from "@bencher/design-system/theme";

const read = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url)));
const brand = read("tokens/brand.json");
const typography = read("tokens/typography.json");
const styles = read("typography/styles.json");
const source = name => read(`tokens/ant-v6/${name}.json`);
const rows = ["seed", "map", "components"].flatMap(name => source(name).groups.flatMap(group => group.rows));
const value = (name, mode) => rows.find(row => row.name === name).values[mode];
const css = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");
const [light, dark] = css.split('[data-bencher-theme="dark"]');

function cssValue(block, key) {
  return block.match(new RegExp(`--ws-${key}: ([^;]+);`))?.[1];
}

for (const [mode, theme] of [["Light", bencherTheme], ["Dark", bencherDarkTheme]]) {
  test(`${mode} Figma values reach both the consumer stylesheet and AntD`, () => {
    const variable = name => (mode === "Dark" && cssValue(dark, name)) || cssValue(light, name);
    assert.equal(theme.token.colorPrimary, value(value("colorPrimary", mode), mode));
    assert.equal(variable("color-primary"), theme.token.colorPrimary);
    assert.equal(theme.token.controlHeightSM, Number(value("controlHeightSM", mode)));
    assert.equal(variable("control-height-sm"), theme.token.controlHeightSM + "px");
    assert.equal(variable("space-4"), theme.token.padding + "px");
    assert.equal(variable("radius"), theme.token.borderRadius + "px");
    assert.equal(variable("font-family"), theme.token.fontFamily);
    const modeId = brand.collection.modes.find(m => m.name === mode).modeId;
    for (const [level, px, leading] of [[1, 28, 40], [2, 26, 36], [4, 18, 28]]) {
      const size = Number(value(`fontSizeHeading${level}`, mode));
      const lineHeight = Number(value(`lineHeightHeading${level}`, mode));
      const alias = typography.variables.find(v => v.name === "fontSize/H" + level);
      const ref = alias.valuesByMode[typography.collection.defaultModeId];
      const atom = level === 4 ? ref : brand.variables.find(v => v.id === ref.id).valuesByMode[modeId];
      if (level !== 4) {
        const line = typography.variables.find(v => v.name === "lineHeight/H" + level);
        const lineRef = line.valuesByMode[typography.collection.defaultModeId];
        assert.equal(brand.variables.find(v => v.id === lineRef.id).valuesByMode[modeId], leading);
        const row = source("text-styles").groups.flatMap(g => g.rows).find(r => r.name === "Heading/" + level);
        assert.equal(row.values["font-size"], `typography/h${level}-font-size · ${px} px`);
        assert.equal(row.values["line-height"], leading + " px");
      }
      assert.equal(atom, px);
      assert.equal(size, atom);
      assert.equal(lineHeight, leading / size);
      const linked = styles.filter(s => s.boundVariables.fontSize?.id === alias.id);
      assert.ok(linked.length >= 2);
      for (const s of linked) {
        assert.equal(s.fontSize, size, s.name);
        assert.deepEqual(s.lineHeight, { unit: "PIXELS", value: leading }, s.name);
      }
      assert.equal(variable(`font-size-h${level}`), size + "px");
      assert.equal(variable(`line-height-h${level}`), String(lineHeight));
      assert.equal(theme.token[`fontSizeHeading${level}`], size);
      assert.equal(theme.token[`lineHeightHeading${level}`], lineHeight);
    }
    assert.equal(variable("shadow-elevated"), theme.token.boxShadow);
    assert.equal(variable("shadow-button-primary"), theme.components.Button.primaryShadow);
    assert.equal(theme.components.Table.headerBg, mode === "Light" ? "#e9edf3" : "#0d0d0d");
    assert.equal(theme.components.Layout.headerHeight, Number(value("Layout/headerHeight", mode)));
    const actual = antd.getDesignToken(theme);
    for (const [name, expected] of Object.entries(theme.token)) {
      const normalize = value => /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : value;
      assert.equal(normalize(actual[name]), normalize(expected), `AntD changed the exported ${mode} token ${name}`);
    }
  });
}

test("heading labels in the Figma token board stay aligned with their values", () => {
  const { layers } = read("figma/nodes/ant-variables-tokens.json");
  const samples = new Map([...layers, ...read("figma/nodes/ant-typography.json").layers].map(n => [n.id, n]));
  for (const row of rows.filter(r => /^(fontSize|lineHeight)Heading[124]$/.test(r.name))) {
    const cells = layers.filter(n => n.parent === row.id && n.name !== row.name);
    assert.deepEqual(cells.map(n => n.name), [row.values.Light, row.values.Dark], row.name);
    for (const cell of cells) {
      assert.equal(layers.find(n => n.parent === cell.id && n.type === "TEXT")?.text, cell.name, cell.id);
    }
  }
  for (const [id, level] of [["388:1149", 1], ["371:160108", 1], ["371:160122", 2]]) {
    const size = Number(value("fontSizeHeading" + level, "Light"));
    const height = size * Number(value("lineHeightHeading" + level, "Light"));
    assert.equal(samples.get(id).text, `${size} / ${height}`, id);
  }
});

test("heading aliases agree with all linked text runs, including invisible instances", () => {
  const bySize = new Map();
  const byStyle = new Map();
  for (const level of [1, 2]) {
    const alias = typography.variables.find(v => v.name === "fontSize/H" + level);
    const size = Number(value("fontSizeHeading" + level, "Light"));
    const line = size * Number(value("lineHeightHeading" + level, "Light"));
    const spec = { size, line };
    bySize.set(alias.id, spec);
    bySize.set(alias.valuesByMode[typography.collection.defaultModeId].id, spec);
    for (const s of styles.filter(s => s.name.split("/").some(part => part.split(" ")[0] === "H" + level))) {
      assert.equal(s.boundVariables.fontSize.id, alias.id, s.name);
      if (s.name.startsWith("Bencher/Numeric/")) assert.ok(s.description.includes(`${size} / ${line} px`), s.name);
      byStyle.set(s.id, spec);
    }
  }
  for (const page of read("figma/pages.json").pages) {
    const { layers, styles: table } = read(page.nodeSnapshot);
    for (const layer of layers) {
      for (const run of layer.runs ?? []) {
        const s = table[run.style];
        const bound = bySize.get(s.boundVariables?.fontSize?.id);
        const linked = byStyle.get(s.textStyleId);
        if (!bound && !linked) continue;
        const id = page.name + " / " + layer.id;
        if (linked) assert.equal(bound, linked, id);
        assert.equal(s.fontSize, bound.size, id);
        assert.deepEqual(s.lineHeight, { unit: "PIXELS", value: bound.line }, id);
      }
    }
  }
});

test("grid presets use viewport breakpoints and the matching Page and Stretch styles", () => {
  const grid = JSON.parse(readFileSync(new URL("../tokens/grid.json", import.meta.url)));
  const spacing = JSON.parse(readFileSync(new URL("../tokens/spacing.json", import.meta.url)));
  const variables = new Map(spacing.variables.map(v => [v.id, v]));
  const styles = new Map(grid.styles.map(style => [style.id, style.layoutGrids[0]]));
  const runtime = antd.getDesignToken(bencherTheme);
  const blocks = new Map();
  for (const match of css.matchAll(/(?:@media \(min-width: (\d+)px\) \{\s*)?:root \{([^}]+)\}/g)) {
    blocks.set(Number(match[1] ?? 0), match[2]);
  }
  for (const preset of grid.presets) {
    const min = grid.breakpoints[preset.breakpoint];
    if (min > 0) assert.equal(min, runtime["screen" + preset.breakpoint.toUpperCase()]);
    const block = blocks.get(min);
    assert.ok(block, "Missing grid CSS for " + preset.device);
    const page = styles.get(preset.pageStyleId);
    const stretch = styles.get(preset.stretchStyleId);
    assert.equal(cssValue(block, "grid-columns"), String(page.count));
    for (const [field, key] of [["gutterSize", "grid-gutter"], ["offset", "grid-page-margin"]]) {
      const semantic = variables.get(page.boundVariables[field].id);
      assert.equal(cssValue(block, key), semantic.codeSyntax.WEB);
      const target = variables.get(Object.values(semantic.valuesByMode)[0].id);
      const scaleKey = target.codeSyntax.WEB.slice("var(--ws-".length, -1);
      assert.equal(cssValue(css, scaleKey), page[field] + "px");
    }
    assert.deepEqual(stretch.boundVariables.gutterSize, page.boundVariables.gutterSize);
    assert.equal(stretch.gutterSize, page.gutterSize);
    assert.equal(stretch.offset, 0);
    assert.equal(cssValue(block, "grid-stretch-margin"), stretch.offset + "px");
  }
});
