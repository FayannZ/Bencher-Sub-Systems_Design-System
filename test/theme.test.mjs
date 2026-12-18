import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { theme as antd } from "antd";
import { bencherDarkTheme, bencherTheme } from "@bencher/design-system/theme";

const source = name => JSON.parse(readFileSync(new URL(`../tokens/ant-v6/${name}.json`, import.meta.url)));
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
    for (const level of [1, 2]) {
      const size = Number(value(`fontSizeHeading${level}`, mode));
      const lineHeight = Number(value(`lineHeightHeading${level}`, mode));
      assert.equal(variable(`font-size-h${level}`), size + "px");
      assert.equal(variable(`line-height-h${level}`), String(lineHeight));
      assert.equal(theme.token[`fontSizeHeading${level}`], size);
      assert.equal(theme.token[`lineHeightHeading${level}`], lineHeight);
    }
    assert.equal(variable("shadow-elevated"), theme.token.boxShadow);
    assert.equal(variable("shadow-button-primary"), theme.components.Button.primaryShadow);
    assert.equal(theme.components.Table.headerBg, value("Table/headerBg", mode));
    assert.equal(theme.components.Layout.headerHeight, Number(value("Layout/headerHeight", mode)));
    const actual = antd.getDesignToken(theme);
    for (const [name, expected] of Object.entries(theme.token)) {
      const normalize = value => /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : value;
      assert.equal(normalize(actual[name]), normalize(expected), `AntD changed the exported ${mode} token ${name}`);
    }
  });
}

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
