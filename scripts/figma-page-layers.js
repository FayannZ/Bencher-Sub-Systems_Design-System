// Run this function inside a read-only Figma Plugin API session. Each window is in
// page preorder, including descendants of invisible layers and component instances.
async function readPageLayers(pageId, start, limit, anchor) {
  const page = await figma.getNodeByIdAsync(pageId);
  if (page?.type !== "PAGE") throw new Error("Expected a Figma page: " + pageId);
  await page.loadAsync();
  figma.skipInvisibleInstanceChildren = false;

  const fields = [
    "opacity", "blendMode", "isMask", "maskType", "clipsContent", "constraints",
    "layoutMode", "layoutWrap", "layoutPositioning", "layoutAlign", "layoutGrow",
    "layoutSizingHorizontal", "layoutSizingVertical", "primaryAxisSizingMode",
    "counterAxisSizingMode", "primaryAxisAlignItems", "counterAxisAlignItems",
    "counterAxisAlignContent", "paddingTop", "paddingBottom", "paddingLeft", "paddingRight",
    "itemSpacing", "counterAxisSpacing", "minWidth", "minHeight", "maxWidth", "maxHeight",
    "fills", "strokes", "strokeWeight", "strokeAlign", "strokeCap", "strokeJoin",
    "strokeTopWeight", "strokeRightWeight", "strokeBottomWeight", "strokeLeftWeight",
    "dashPattern", "cornerRadius", "cornerSmoothing", "topLeftRadius", "topRightRadius",
    "bottomLeftRadius", "bottomRightRadius", "effects", "fillStyleId", "strokeStyleId",
    "effectStyleId", "textStyleId", "gridStyleId", "layoutGrids", "boundVariables",
    "explicitVariableModes", "vectorPaths", "arcData", "booleanOperation", "exportSettings",
    "textAlignHorizontal", "textAlignVertical", "textAutoResize", "textTruncation",
    "maxLines", "paragraphIndent", "paragraphSpacing"
  ];
  const textFields = ["fontName", "fontSize", "lineHeight", "letterSpacing", "fills",
    "textStyleId", "textCase", "textDecoration", "hyperlink", "listOptions", "indentation", "boundVariables"];
  const styles = [];
  const styleIds = new Map();
  function intern(style) {
    const key = JSON.stringify(style);
    if (!styleIds.has(key)) { styleIds.set(key, styles.length); styles.push(style); }
    return styleIds.get(key);
  }
  const nodes = [];
  let index = anchor ? start : 0;
  function visit(n, parent) {
    if (index >= start + limit) return;
    if (index++ >= start) nodes.push({ n, parent });
    if ("children" in n) for (const child of n.children) {
      if (index >= start + limit) break;
      visit(child, n.id);
    }
  }
  if (anchor) {
    // Nested instance IDs can be virtual. Descend through actual children, including hidden ones.
    let current = page;
    const ancestors = [];
    for (const offset of anchor.path) {
      const siblings = current.children;
      ancestors.push({ parent: current.id, siblings, offset });
      current = siblings[offset];
      if (!current) throw new Error("Missing child on path to " + anchor.id);
    }
    if (current.id !== anchor.id || !ancestors.length) throw new Error("Stale window " + anchor.id);
    visit(current, ancestors[ancestors.length - 1].parent);
    for (let i = ancestors.length - 1; i >= 0 && index < start + limit; i--) {
      const { parent, siblings, offset } = ancestors[i];
      for (let j = offset + 1; j < siblings.length && index < start + limit; j++)
        visit(siblings[j], parent);
    }
  } else {
    for (const child of page.children) visit(child, page.id);
  }
  const layers = [];
  for (const { n, parent } of nodes) {
    const row = { id: n.id, parent, type: n.type, name: n.name, visible: n.visible };
    if ("width" in n) {
      row.width = n.width;
      row.height = n.height;
      row.transform = n.relativeTransform;
    }
    const style = {};
    for (const key of fields) {
      if (!(key in n)) continue;
      const value = n[key];
      if (value == null || typeof value === "symbol" || value === "") continue;
      if (typeof value === "object" && !Object.keys(value).length) continue;
      style[key] = value;
    }
    row.style = intern(style);
    if (n.type === "TEXT") {
      row.text = n.characters;
      row.runs = n.getStyledTextSegments(textFields).map(({ characters, start, end, ...properties }) =>
        ({ start, end, style: intern(properties) }));
    }
    if (n.type === "INSTANCE") {
      const main = await n.getMainComponentAsync();
      if (main) row.source = { id: main.id, key: main.key, name: main.name };
      const properties = {};
      let props;
      try {
        props = n.componentProperties;
      } catch {
        // Some sets do not expose properties until their defining page is loaded.
        let owner = main;
        while (owner && owner.type !== "PAGE") owner = owner.parent;
        if (owner) await owner.loadAsync();
        props = n.componentProperties;
      }
      for (const [key, prop] of Object.entries(props)) {
        const { preferredValues, ...rest } = prop;
        if (preferredValues?.length) rest.preferredValuesRef = intern(preferredValues);
        properties[key] = rest;
      }
      if (Object.keys(properties).length) row.properties = properties;
      if (n.overrides?.length) row.overrides = n.overrides;
    }
    if (n.type === "COMPONENT" || n.type === "COMPONENT_SET") row.key = n.key;
    if (n.componentPropertyReferences && Object.keys(n.componentPropertyReferences).length)
      row.propertyReferences = n.componentPropertyReferences;
    if ("reactions" in n && n.reactions.length) row.reactions = n.reactions;
    if (n.locked) row.locked = true;
    layers.push(row);
  }
  return { pageId, start, layers, styles };
}
