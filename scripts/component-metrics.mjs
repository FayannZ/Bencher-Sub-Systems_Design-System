// Read rendered variants as well as token tables. Hidden slots retain their authored dimensions.
import { readFileSync } from "node:fs";

export function designPage(slug) {
  const read = path => JSON.parse(readFileSync(new URL("../" + path, import.meta.url)));
  const { layers, styles } = read("figma/nodes/" + slug + ".json");
  const { components } = read("components/" + slug + ".json");
  const nodes = new Map(layers.map(node => [node.id, node]));
  const children = new Map();
  for (const node of layers) {
    if (!children.has(node.parent)) children.set(node.parent, []);
    children.get(node.parent).push(node);
  }
  function firstText(node) {
    if (node.type === "TEXT") return styles[node.runs[0].style];
    for (const child of children.get(node.id) ?? []) {
      const text = firstText(child);
      if (text) return text;
    }
  }
  function variant(family, values) {
    const candidates = components.find(c => c.name === family)?.variants.filter(v =>
      Object.entries(values).every(([key, value]) => v.values[key] === value));
    if (candidates?.length !== 1) throw Error("Ambiguous or missing " + slug + "/" + family + " " + JSON.stringify(values));
    return nodes.get(candidates[0].id);
  }
  return { components, nodes, children, styles, firstText, variant };
}

const sizes = { small: "SM", middle: "", large: "LG" };
const buttons = designPage("ant-button");
const tabs = designPage("ant-tabs");
// The new navigation artwork does not use the generic Ant token table's text size.
// Measure both themes and all 48 item variants, excluding nested extra/tag glyphs.
const menu = designPage("ant-menu");
const menuSizes = { normal: new Set(), alternate: new Set() };
for (const theme of ["Light", "Dark"]) {
  const family = menu.components.find(c => c.name === ".Menu item - " + theme);
  for (const { id, values: v } of family.variants) {
    const title = menu.children.get(id).find(n => n.name === "submenu-title");
    const slot = menu.children.get(title.id).find(n => n.name === "Icon");
    if (!slot || slot.width !== slot.height) throw Error("Missing or non-square menu icon " + id);
    const normal = v.State === "default" && v.Danger === "False" && v.Disabled === "False";
    menuSizes[normal ? "normal" : "alternate"].add(slot.width);
  }
}
if (menuSizes.normal.size !== 1 || menuSizes.alternate.size !== 1) throw Error("Inconsistent menu state icon sizes");
export const [menuAlternateIcon] = menuSizes.alternate;
export const metrics = { Button: {}, Tabs: {}, Menu: { iconSize: [...menuSizes.normal][0] } };
export const buttonSizes = {};
function icons(node) {
  const slots = buttons.children.get(node.id).filter(n => n.type === "INSTANCE" && n.name === "Icon");
  for (const slot of slots) {
    if (slot.width !== slot.height || Number(slot.properties?.Size?.value) !== slot.width) {
      throw Error("Button icon dimensions disagree with the Figma Size variant at " + slot.id);
    }
  }
  return slots.map(n => n.width);
}
// Figma measures the inset from the outside edge, including the inside stroke.
function textInset(node) {
  const style = buttons.styles[node.style];
  const children = buttons.children.get(node.id);
  const text = children.find(child => child.type === "TEXT");
  if (!text?.visible || children.some(child => child !== text && child.visible) ||
      style.strokeAlign !== "INSIDE" || style.paddingLeft !== style.paddingRight ||
      text.transform[0][2] !== style.paddingLeft || node.width !== text.width + 2 * style.paddingLeft) {
    throw Error("Unexpected text-only Button layout at " + node.id);
  }
  return style.paddingLeft;
}
function padding(style) {
  const a = ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"].map(k => style[k] === 0 ? "0" : style[k] + "px");
  if (a[1] === a[3]) {
    a.pop();
    if (a[0] === a[2]) {
      a.pop();
      if (a[0] === a[1]) a.pop();
    }
  }
  return a.join(" ");
}
for (const [Size, suffix] of Object.entries(sizes)) {
  const neutral = { Variant: "outlined", Shape: "default", Disabled: "False", State: "default", Size };
  const only = buttons.variant("Button", { ...neutral, "Icon Only": "True" });
  const label = buttons.variant("Button", { ...neutral, "Icon Only": "False" });
  const text = buttons.firstText(label);
  const round = buttons.variant("Button", { ...neutral, Shape: "round", "Icon Only": "False" });
  buttonSizes[Size] = {
    only: icons(only)[0], label: icons(label)[0], height: only.height,
    textInset: textInset(label), roundTextInset: textInset(round),
  };
  metrics.Button["onlyIconSize" + suffix] = icons(only)[0];
  metrics.Button["contentFontSize" + suffix] = text.fontSize;
  metrics.Button["contentLineHeight" + suffix] = text.lineHeight.value / text.fontSize;
  const tab = { "Tab Position": "top", Current: "False", Disabled: "False", Size };
  const line = tabs.variant(".Tab Item", { ...tab, State: "default" });
  const card = tabs.variant(".Tab Card Item", { ...tab, "Add Item": "False" });
  metrics.Tabs["titleFontSize" + suffix] = tabs.firstText(line).fontSize;
  metrics.Tabs["horizontalItemPadding" + suffix] = padding(tabs.styles[line.style]);
  metrics.Tabs["cardHeight" + suffix] = card.height;
  metrics.Tabs["cardPadding" + suffix] = padding(tabs.styles[card.style]);
}

function glyph(page, parent, name = "Icon") {
  for (const child of page.children.get(parent.id) ?? []) {
    if (child.name === name) return child;
    const nested = glyph(page, child, name);
    if (nested) return nested;
  }
}
const overview = designPage("ant-components-overview");
const popconfirm = overview.nodes.get("2:22266");
export const popconfirmIconSize = glyph(overview, popconfirm).width;
const modal = designPage("ant-modal");
const message = designPage("ant-message");
const alert = designPage("ant-alert");
const baseAlert = { Type: "Success", Banner: "False", Variant: "outlined" };
// The local Modal Base uses H2. AntD's shared title rows still describe Dialog.
const modalBase = modal.variant(".Modal Base", { Dialog: "False", "Full Content": "False" });
const modalTitle = modal.firstText(glyph(modal, modalBase, "Modal Title"));
metrics.Modal = {
  fontSizeLG: glyph(modal, modal.variant(".Modal Close Icon", { Hover: "False" })).width,
  titleFontSize: modalTitle.fontSize,
  titleLineHeight: modalTitle.lineHeight.value / modalTitle.fontSize,
};
metrics.Message = { fontSizeLG: glyph(message, message.variant("Message", { Type: "info" })).width };
// The Bencher component binds its own insets independently of the Ant reference table.
const detailedAlert = alert.variant("Alert", { ...baseAlert, Description: "True" });
metrics.Alert = {
  withDescriptionIconSize: glyph(alert, detailedAlert).width,
  withDescriptionPadding: padding(alert.styles[detailedAlert.style]),
};
const compactAlert = alert.variant("Alert", { ...baseAlert, Description: "False" });
export const alertIconSize = glyph(alert, compactAlert).width;
export const alertStrokeWidth = alert.styles[compactAlert.style].strokeWeight;

// Keep slot sizes invariant across interaction states, including hidden slots.
// Only round icon-only controls need a width distinct from their height.
const families = { Button: "primary", "Default Button": "default", "Danger Button": "danger" };
const dimensions = new Map();
const widths = new Map();
for (const family of buttons.components) {
  if (!(family.name in families)) continue;
  for (const { id, values } of family.variants) {
    const { Variant, Size, Shape, Disabled } = values;
    const only = values["Icon Only"] === "True";
    const node = buttons.nodes.get(id);
    if (!only && textInset(node) !== buttonSizes[Size][Shape === "round" ? "roundTextInset" : "textInset"]) {
      throw Error("Inconsistent text-only Button inset at " + id);
    }
    const slots = icons(node);
    const expected = only ? buttonSizes[Size].only : buttonSizes[Size].label;
    if (slots.length !== (only ? 1 : 2) || slots.some(value => value !== expected)) {
      throw Error("Button icon slots must stay at " + expected + "px across states at " + id);
    }
    const selector = [families[family.name], Variant, Size, Shape, only ? "only" : "label", Disabled === "True" ? "disabled" : "enabled"].join("-");
    const geometry = node.width + "x" + node.height;
    if (dimensions.has(selector) && dimensions.get(selector) !== geometry) {
      throw Error("Button dimensions change across interaction states at " + id);
    }
    dimensions.set(selector, geometry);
    if (only && node.width !== node.height) {
      if (!widths.has(node.width)) widths.set(node.width, new Set());
      widths.get(node.width).add(".bencher-btn-" + selector);
    }
  }
}
export const buttonStateCss = [...widths].map(([width, selectors]) =>
  [...selectors].join(",\n") + " { --bencher-state-width: " + width + "px; }"
).join("\n\n") + "\n";
