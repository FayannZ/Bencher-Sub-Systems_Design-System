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
    assert.equal(variable("shadow-elevated"), theme.token.boxShadow);
    assert.equal(variable("shadow-button-primary"), theme.components.Button.primaryShadow);
    assert.equal(theme.components.Table.headerBg, value("Table/headerBg", mode));
    assert.equal(theme.components.Layout.headerHeight, Number(value("Layout/headerHeight", mode)));
    const actual = antd.getDesignToken(theme);
    for (const [name, expected] of Object.entries(theme.token)) {
      assert.equal(actual[name], expected, `AntD changed the exported ${mode} token ${name}`);
    }
  });
}
