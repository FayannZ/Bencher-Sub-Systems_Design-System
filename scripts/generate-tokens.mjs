// Emit both public surfaces from the checked-in Figma export. No Figma access is needed to build.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { metrics, menuAlternateIcon, designPage, buttonSizes, buttonStateCss, alertIconSize, alertStrokeWidth, popconfirmIconSize } from "./component-metrics.mjs";
import { bencherEffects } from "./surface-effects.mjs";
import { bencherIconSizes, iconSizeCss } from "./icon-sizes.mjs";
import { bencherSpacing, gridLength, spacingCss } from "./spacing.mjs";
import { alertRadius, buttonRadius, libraryCss, fontStack, brandValue, cardValue, workspaceValue } from "./library.mjs";

const root = new URL("../", import.meta.url);
function readRows(table) {
  const file = new URL(`tokens/ant-v6/${table}.json`, root);
  return JSON.parse(readFileSync(file, "utf8")).groups.flatMap(group => group.rows);
}

const globals = ["colors", "seed", "map", "alias"].flatMap(readRows);
// Button/groupBorderColor belongs to AntD's internal deprecated Button.Group implementation.
const componentRows = readRows("components").filter(row =>
  // Per-script weight belongs on the Chinese label run, never on the whole button.
  row.name !== "Button/groupBorderColor" && row.name !== "Button/fontWeightLGChinese"
);
// Custom Card sizes, effects and surface tokens use the DS stylesheet.
const nativeCard = new Set(["actionsBg", "actionsLiMargin", "bodyPadding", "bodyPaddingSM",
  "extraColor", "headerBg", "headerFontSize", "headerFontSizeSM", "headerHeight", "headerHeightSM",
  "headerPadding", "headerPaddingSM", "tabsMarginBottom"]);
const definitions = new Map([...globals, ...componentRows].map(row => [row.name, row.values]));

definitions.set("colorOnPrimary", Object.fromEntries(
  ["Light", "Dark"].map(mode => [mode, brandValue("colorOnPrimary", mode)])));

// The export stores surface elevation on the modal's default layer rather than in the token table.
const modals = JSON.parse(readFileSync(new URL("components/ant-modal.json", root), "utf8"));
const modalBase = modals.components.find(component => component.id === "2:81678");
if (!modalBase) throw new Error("Cannot locate the Figma modal surface for boxShadow");
const effects = modals.styles[modalBase.defaultLayer.style].effects ?? [];
const shadows = effects.filter(effect => effect.visible && effect.type === "DROP_SHADOW");
const elevation = shadows.map(({ offset, radius, spread, color }) => {
  const rgb = [color.r, color.g, color.b].map(value => Math.round(value * 255));
  return `${offset.x}px ${offset.y}px ${radius}px ${spread}px rgba(${rgb.join(", ")}, ${Number(color.a.toFixed(4))})`;
}).join(", ") || "none";
definitions.set("boxShadow", { Light: elevation, Dark: elevation });

// Public names stay stable when a design value changes. Keep lengths distinct from unitless values.
const lengths = {
  "space-1": "sizeXXS", "space-2": "sizeXS", "space-3": "sizeSM", "space-4": "size",
  "space-5": "sizeMD", "space-6": "sizeLG", "space-8": "sizeXL", "space-12": "sizeXXL",
  "radius-zero": "borderRadiusZero", "radius-xl": "borderRadiusXL", "radius-xxl": "borderRadiusXXL",
  "radius-outer": "borderRadiusOuter", "radius-xs": "borderRadiusXS", "radius-sm": "borderRadiusSM", "radius": "borderRadius",
  "radius-lg": "borderRadiusLG", "radius-pill": "borderRadiusFull",
  "font-size-sm": "fontSizeSM", "font-size": "fontSize", "font-size-lg": "fontSizeLG",
  "font-size-h1": "fontSizeHeading1", "font-size-h2": "fontSizeHeading2", "font-size-h3": "fontSizeHeading3",
  "font-size-h4": "fontSizeHeading4", "font-size-h5": "fontSizeHeading5",
  "control-height-sm": "controlHeightSM", "control-height": "controlHeight", "control-height-lg": "controlHeightLG",
  "sidebar-width": "layout/sidebarWidthMD",
};
const values = {
  "color-on-primary": "colorOnPrimary", "color-primary": "colorPrimary", "color-primary-hover": "colorPrimaryHover", "color-primary-active": "colorPrimaryActive",
  "color-success": "colorSuccess", "color-warning": "colorWarning", "color-error": "colorError", "color-info": "colorInfo",
  "color-text": "colorText", "color-text-secondary": "colorTextSecondary", "color-text-disabled": "colorTextDisabled",
  "color-bg-layout": "colorBgLayout", "color-bg-container": "colorBgContainer", "color-bg-elevated": "colorBgElevated",
  "color-border": "colorBorder", "color-border-secondary": "colorBorderSecondary",
  "font-family": "fontFamily", "font-mono": "fontFamilyCode", "font-weight-strong": "fontWeightStrong", "line-height": "lineHeight",
  "line-height-h1": "lineHeightHeading1", "line-height-h2": "lineHeightHeading2",
  "line-height-h3": "lineHeightHeading3", "line-height-h4": "lineHeightHeading4",
  "shadow-elevated": "boxShadow", "shadow-button": "Button/defaultShadow", "shadow-button-primary": "Button/primaryShadow",
  "shadow-button-danger": "Button/dangerShadow",
};

// Only AntD global tokens belong under ThemeConfig.token. Layout/sidebarWidthMD and
// borderRadiusFull are Figma-only. Component overrides are emitted in their own namespaces.
const globalKeys = [
  ...Object.values(lengths).filter(name => !["layout/sidebarWidthMD", "borderRadiusFull", "borderRadiusZero", "borderRadiusXL", "borderRadiusXXL"].includes(name)),
  ...Object.values(values).filter(name => !name.includes("/") && name !== "colorOnPrimary"),
  "colorLink", "colorLinkHover", "colorLinkActive", "colorBgBase", "colorTextBase",
  "colorTextTertiary", "colorTextQuaternary", "colorFill", "colorFillSecondary", "colorFillTertiary",
  "colorFillQuaternary", "colorPrimaryBg", "colorPrimaryBgHover", "colorPrimaryBorder",
  "colorPrimaryBorderHover", "colorPrimaryText", "colorPrimaryTextHover", "colorPrimaryTextActive",
  ...globals.map(row => row.name).filter(name =>
    /^color(Success|Warning|Error|Info)(Bg|Border|Text|Hover|Active)/.test(name)
  ),
  "paddingXXS", "paddingXS", "paddingSM", "padding", "paddingMD", "paddingLG", "paddingXL",
  "marginXXS", "marginXS", "marginSM", "margin", "marginMD", "marginLG", "marginXL", "marginXXL",
  "lineHeightSM", "lineHeightLG", "screenXS", "screenXSMin",
  "colorBgBlur", "colorSplit", "colorHighlight", "colorErrorOutline", "colorWarningOutline",
  "controlItemBgActive", "controlItemBgActiveHover", "colorBgSolidActive", "controlOutline",
];

function resolve(name, mode, path = []) {
  if (path.includes(name)) throw new Error(`Circular token alias: ${[...path, name].join(" -> ")}`);
  const raw = definitions.get(name)?.[mode];
  if (raw == null) throw new Error(`Missing ${mode} value for ${name}`);
  if (typeof raw === "object") {
    if (!/^#[\da-f]{6}$/i.test(raw.color) || !/^\d+(\.\d+)?%$/.test(raw.opacity)) {
      throw new Error(`Invalid color and opacity in ${name}`);
    }
    const rgb = raw.color.slice(1).match(/../g).map(hex => parseInt(hex, 16));
    return `rgba(${rgb.join(", ")}, ${parseFloat(raw.opacity) / 100})`;
  }
  if (definitions.has(raw)) return resolve(raw, mode, [...path, name]);
  if (name === "fontFamily" || name === "fontFamilyCode") {
    return fontStack;
  }
  if (/^-?\d+(\.\d+)?\s*px$/.test(raw) && name.startsWith("Card/")) return parseFloat(raw);
  if (/^-?\d+(\.\d+)?$/.test(raw)) return Number(raw);
  if (!["none", "unset", "auto", "transparent"].includes(raw) && /^[a-z][\w/]*$/i.test(raw)) throw new Error(`Unresolved token ${raw} in ${name}`);
  return raw;
}

// The local Table collection overrides the generic Ant v6 reference table.
// Its dark separator aliases the external library's colorBorderSecondary.
const table = JSON.parse(readFileSync(new URL("tokens/table.json", root), "utf8"));
const tableProperty = field => "table-" + field.replace(/[A-Z]/g, c => "-" + c.toLowerCase());
function tableValues(mode) {
  const { modeId } = table.collection.modes.find(m => m.name === mode);
  return Object.fromEntries(table.variables.map(v => {
    const color = v.valuesByMode[modeId];
    let value;
    if (color.type === "VARIABLE_ALIAS") {
      if (color.id !== "VariableID:1164357290dc66856ca88c6234b7cb93c19949e0/1614:8")
        throw Error("Unknown Table alias " + color.id);
      value = resolve("colorBorderSecondary", mode);
    } else {
      if (color.a !== 1) throw Error("Unexpected Table transparency");
      value = "#" + [color.r, color.g, color.b].map(c => Math.round(255 * c).toString(16).padStart(2, "0")).join("");
    }
    return [v.name.split("/")[1], value];
  }));
}

function makeTheme(mode) {
  const token = Object.fromEntries(globalKeys.map(name => [name, resolve(name, mode)]));
  // The map variable colorBorderDisabled uses the same light and dark swatches as colorBorder.
  token.colorBorderDisabled = resolve("colorBorder", mode);
  const components = {};
  for (const row of componentRows) {
    const [group, key] = row.name.split("/");
    if ((group === "Card" && !nativeCard.has(key)) || row.name === "Typography/codeBorderRadius") continue;
    // These compound controls use their underlying AntD component's token namespace.
    const component = ({ AutoComplete: "Select", TimePicker: "DatePicker" })[group] ?? group;
    components[component] ??= {};
    // The Figma row labeled "circleTextFontSize 2" describes the circular progress icon.
    const tokenKey = row.name === "Progress/circleTextFontSize 2" ? "circleIconFontSize" : key;
    const resolved = resolve(row.name, mode);
    if (tokenKey in components[component] && components[component][tokenKey] !== resolved) {
      throw new Error(`Conflicting Figma values for ${mode} ${component}.${tokenKey}`);
    }
    components[component][tokenKey] = resolved;
  }
  for (const [name, measured] of Object.entries(metrics)) Object.assign(components[name], measured);
  // AntD uses the large radius token for the Alert surface at every size.
  components.Alert.borderRadiusLG = alertRadius;
  if (components.Modal.titleFontSize !== token.fontSizeHeading2 ||
      components.Modal.titleLineHeight !== token.lineHeightHeading2) {
    throw Error("Modal Base title differs from the local H2 scale");
  }
  if (components.Button.borderRadiusLG !== buttonRadius) throw Error("Button radius differs from the local Figma variable");
  Object.assign(components.Card, {
    borderRadiusLG: cardValue("radius/md", mode),
    colorBgContainer: cardValue("surface/base", mode),
    colorBorderSecondary: cardValue("stroke/border", mode),
    colorText: cardValue("text/body", mode),
    colorTextHeading: cardValue("text/title", mode),
  });
  Object.assign(components.Table, tableValues(mode));
  return { token, components };
}

function cssVariables(mode) {
  const variables = {
    "button-only-icon-size-sm": metrics.Button.onlyIconSizeSM + "px",
    "button-only-icon-size": metrics.Button.onlyIconSize + "px",
    "button-only-icon-size-lg": metrics.Button.onlyIconSizeLG + "px",
    "modal-title-font-size": "var(--ws-font-size-h2)",
    "modal-title-line-height": "var(--ws-line-height-h2)",
    "modal-title-font-weight": "var(--ws-font-weight-strong)",
    "menu-icon-size": metrics.Menu.iconSize + "px",
    "menu-alternate-icon-size": menuAlternateIcon + "px",
    "alert-icon-size": alertIconSize + "px",
    "alert-stroke-width": alertStrokeWidth + "px",
    "popconfirm-icon-size": popconfirmIconSize + "px",
  };
  for (const [property, key] of Object.entries(lengths)) {
    const length = resolve(key, mode);
    if (typeof length !== "number") throw new Error(`Expected a length for ${key}`);
    variables[property] = `${length}px`;
  }
  for (const [property, key] of Object.entries(values)) variables[property] = resolve(key, mode);
  for (const [field, value] of Object.entries(tableValues(mode))) {
    variables[tableProperty(field)] = value;
  }
  const surface = bencherEffects[mode.toLowerCase()];
  for (const [level, shadow] of Object.entries(surface.shadow)) variables["shadow-" + level] = shadow;
  for (const [level, blur] of Object.entries(surface.blur)) {
    variables["blur-" + level] = blur.backdropFilter;
    variables["blur-" + level + "-fill"] = blur.backgroundColor;
  }
  return variables;
}

writeFileSync(new URL("styles/bencher.css", root), libraryCss);
const light = cssVariables("Light");
const dark = cssVariables("Dark");
function cssBlock(selector, entries) {
  const lines = entries.map(([key, value]) => `  --ws-${key}: ${value};`);
  for (const variable of table.variables) {
    const property = tableProperty(variable.name.split("/")[1]);
    if (!entries.some(([key]) => key === property)) continue;
    const alias = variable.codeSyntax.WEB.match(/^var\((--[\w-]+)\)$/)?.[1];
    if (!alias) throw Error("Invalid Table CSS name for " + variable.name);
    lines.push(`  ${alias}: var(--ws-${property});`);
  }
  return `${selector} {\n${lines.join("\n")}\n}`;
}

const banner = "Generated from tokens/ant-v6 by npm run build.";
const grid = JSON.parse(readFileSync(new URL("tokens/grid.json", root), "utf8"));
const gridStyles = new Map(grid.styles.map(style => [style.id, style.layoutGrids[0]]));
const gridBlocks = [...grid.presets].sort((a, b) =>
  grid.breakpoints[a.breakpoint] - grid.breakpoints[b.breakpoint]
).map(preset => {
  const page = gridStyles.get(preset.pageStyleId);
  const stretch = gridStyles.get(preset.stretchStyleId);
  const minWidth = grid.breakpoints[preset.breakpoint];
  const gutter = gridLength(page, "gutterSize");
  if (gutter !== gridLength(stretch, "gutterSize") || stretch.offset !== 0 || stretch.count !== page.count) {
    throw new Error("Incompatible Page and Stretch grids for " + preset.device);
  }
  const block = cssBlock(":root", [
    ["grid-columns", page.count],
    ["grid-gutter", gutter],
    ["grid-page-margin", gridLength(page, "offset")],
    ["grid-stretch-margin", `${stretch.offset}px`],
  ]);
  return minWidth === 0 ? block : `@media (min-width: ${minWidth}px) {\n${block.replace(/^/gm, "  ")}\n}`;
});
// These are four scaled instances of one SVG. Read the frames, including the artwork's whitespace.
const empty = designPage("ant-empty");
const closedJob = empty.components.find(c => c.name === "Empty Image / Closed Job");
const source = empty.variant("Empty Image", { Type: "closed-job" });
const closedJobSizes = Object.fromEntries(closedJob.variants.map(({ id, values: { Size } }) => {
  const { width, height } = empty.nodes.get(id);
  const [art] = empty.children.get(id);
  if (art.source?.id !== source.id || art.width !== width || art.height !== height ||
      width * source.height !== height * source.width) throw Error("Unexpected closed-job artwork at " + id);
  return [Size, { width, height }];
}));
const closedJobDefault = closedJob.variants.find(v => v.id === closedJob.defaultVariantId).values.Size;
// The three Figma frames use the same artwork with transparent padding.
const contentSvg = readFileSync(new URL("styles/empty/content-empty.svg", root)).toString("base64");
const contentEmpty = empty.components.find(c => c.name === "Empty Image / Content Empty");
const contentSizes = Object.fromEntries(contentEmpty.variants.map(({ id, values: { Size } }) => {
  const { width, height } = empty.nodes.get(id);
  return [Size, { width, height }];
}));
const contentDefault = contentEmpty.variants.find(v => v.id === contentEmpty.defaultVariantId).values.Size;
mkdirSync(new URL("src/generated/", root), { recursive: true });
writeFileSync(new URL("src/generated/content-empty.ts", root),
  "// Generated from Figma Empty Image / Content Empty.\n" +
  "export const contentEmptyImageSizes = " + JSON.stringify(contentSizes, null, 2) + " as const;\n" +
  "export const defaultContentEmptySize = " + JSON.stringify(contentDefault) + ";\n" +
  'export const contentEmptyImageUrl: string = "data:image/svg+xml;base64,' + contentSvg + '";\n');
const changedInDark = Object.entries(dark).filter(([key, value]) => value !== light[key]);
writeFileSync(new URL("styles/tokens.css", root), [
  "/* Generated from Figma tokens, grid and effects by npm run build. */",
  cssBlock(':root, [data-bencher-theme="light"]', Object.entries(light)),
  cssBlock('[data-bencher-theme="dark"]', changedInDark),
  "/* Figma spacing scale and semantic aliases. */",
  cssBlock(":root", [...spacingCss]),
  "/* Figma Bencher · Icon Size */",
  cssBlock(":root", [...iconSizeCss]),
  "/* Empty Image / Content Empty */",
  cssBlock(":root", Object.entries(contentSizes).flatMap(([size, dimensions]) =>
    Object.entries(dimensions).map(([axis, px]) => [`empty-content-empty-${size}-${axis}`, px + "px"]))),
  "/* Empty Image / Closed Job */",
  cssBlock(":root", Object.entries(closedJobSizes).flatMap(([size, dimensions]) =>
    Object.entries(dimensions).map(([axis, px]) => [`empty-closed-job-${size}-${axis}`, px + "px"]))),
  "/* Responsive layout presets from tokens/grid.json. */",
  ...gridBlocks,
].join("\n\n") + "\n");

writeFileSync(new URL("src/generated/closed-job.ts", root),
  "// Generated from Figma Empty Image / Closed Job variants.\n" +
  "export const closedJobImageSizes = " + JSON.stringify(closedJobSizes, null, 2) + " as const;\n" +
  "export const defaultClosedJobSize = " + JSON.stringify(closedJobDefault) + ";\n");
writeFileSync(new URL("src/generated/icon-sizes.ts", root),
  "// Generated from tokens/icon-sizes.json. Numeric lengths in CSS pixels.\n" +
  "export const bencherIconSizes = " + JSON.stringify(bencherIconSizes, null, 2) + " as const;\n");
const loading = JSON.parse(readFileSync(new URL("components/ant-empty.json", root), "utf8"))
  .components.find(family => family.name === "Loading Image / Bencher");
const loadingSizes = Object.fromEntries(loading.variants.map(v => [v.values.Size, [v.width, v.height]]));
const loadingSvg = readFileSync(new URL("styles/loading/bencher-loading.svg", root)).toString("base64");
writeFileSync(new URL("src/generated/loading-image.ts", root),
  "// Generated from the Figma Loading Image variants and the motion-safe SVG.\n" +
  "export const loadingImageSizes = " + JSON.stringify(loadingSizes, null, 2) + " as const;\n" +
  'export const loadingImageUrl: string = "data:image/svg+xml;base64,' + loadingSvg + '";\n');
const rail = Object.fromEntries(["expanded", "compact", "folded", "mobile"].map(k => [k, workspaceValue("rail/" + k)]));
writeFileSync(new URL("src/generated/workspace.ts", root),
  "// Generated from tokens/workspace.json\nexport const workspaceMetrics = " +
  JSON.stringify({ rail, filterMinCount: workspaceValue("filterRow/minCount") }, null, 2) + " as const;\n");
writeFileSync(new URL("src/generated/spacing.ts", root),
  "// Generated from tokens/spacing.json. Numeric lengths in CSS pixels.\n" +
  "export const bencherSpacing = " + JSON.stringify(bencherSpacing, null, 2) + " as const;\n" +
  "export type BencherSpacing = typeof bencherSpacing;\n");
writeFileSync(new URL("src/generated/effects.ts", root),
  "// Generated from tokens/effects.json and the corresponding Figma samples.\n" +
  "export const bencherEffects = " + JSON.stringify(bencherEffects, null, 2) + " as const;\n" +
  "export type ShadowLevel = keyof typeof bencherEffects.light.shadow;\n" +
  "export type BlurLevel = keyof typeof bencherEffects.light.blur;\n");
writeFileSync(new URL("src/generated/button-sizes.ts", root),
  "// Generated from Figma Button variants.\nexport const buttonSizes = " + JSON.stringify(buttonSizes, null, 2) + " as const;\n");
writeFileSync(new URL("styles/button-states.css", root), "/* Generated from Figma Button variants. */\n" + buttonStateCss);
const themes = ["Light", "Dark"].map(mode =>
  `export const ${mode.toLowerCase()}: ThemeConfig = ${JSON.stringify(makeTheme(mode), null, 2)};\n`
);
writeFileSync(new URL("src/generated/theme-values.ts", root),
  `// ${banner}\nimport type { ThemeConfig } from "antd";\n\n${themes.join("\n")}`);
