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
  for (const slot of slots) if (slot.width !== slot.height) throw Error("Non-square icon " + slot.id);
  return slots.map(n => n.width);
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
  buttonSizes[Size] = { only: icons(only)[0], label: icons(label)[0], height: only.height };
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

// Encode only variant differences. Neutral and disabled controls continue to inherit the
// public token. :hover and :active rules follow base rules to preserve CSS precedence.
const states = new Map();
const families = { Button: "primary", "Default Button": "default", "Danger Button": "danger" };
for (const family of buttons.components) {
  if (!(family.name in families)) continue;
  for (const { id, values } of family.variants) {
    const { Variant, Size, State, Shape, Disabled } = values;
    const only = values["Icon Only"] === "True";
    const selector = [families[family.name], Variant, Size, Shape, only ? "only" : "label", Disabled === "True" ? "disabled" : "enabled"].join("-");
    if (!states.has(selector)) states.set(selector, {});
    const node = buttons.nodes.get(id);
    const slots = icons(node);
    if (slots.length !== (only ? 1 : 2)) throw Error("Missing Button icon slot at " + id);
    states.get(selector)[State] = {
      only: only ? slots[0] : null, start: only ? null : slots[0], end: only ? null : slots[1],
      width: only ? node.width : null, height: only ? node.height : null, Size,
    };
  }
}
const rules = [];
for (const state of ["default", "hover", "active"]) {
  const grouped = new Map();
  for (const [selector, records] of states) {
    const current = records[state];
    if (!current) continue;
    const base = buttonSizes[current.Size];
    const standard = { only: base.only, start: base.label, end: base.label, width: current.height };
    const declarations = [];
    for (const [key, fallback] of Object.entries(standard)) {
      const value = current[key];
      if (value == null) continue;
      const prev = state === "active" ? (records.hover ?? records.default) : records.default;
      if (state === "default" ? value === fallback :
          value === prev?.[key] && value === records.default?.[key]) continue;
      declarations.push("--bencher-state-" + key + ": " + (value === fallback ? "initial" : value + "px") + ";");
    }
    if (!declarations.length) continue;
    const body = declarations.join(" ");
    if (!grouped.has(body)) grouped.set(body, []);
    grouped.get(body).push(".bencher-btn-" + selector + (state === "default" ? "" : ":" + state));
  }
  for (const [body, selectors] of grouped) rules.push(selectors.join(",\n") + " { " + body + " }");
}
export const buttonStateCss = rules.join("\n\n") + "\n";
