// Run in a read-only Figma session. Keep the traversal independent of the data exporter.
async function inspectPageLayers(pageId, windowSize = 600) {
  const page = await figma.getNodeByIdAsync(pageId);
  if (page?.type !== "PAGE") throw new Error("Missing page " + pageId);
  await page.loadAsync();
  figma.skipInvisibleInstanceChildren = false;
  const windows = [];
  let count = 0, hidden = 0, h = 2166136261;
  function walk(node, parent, path) {
    if (count % windowSize === 0) windows.push({ id: node.id, path: [...path], h: 2166136261 });
    const window = windows[windows.length - 1];
    count++;
    if (!node.visible) hidden++;
    for (const ch of node.id + "|" + parent + "|" + Number(node.visible) + "\n") {
      h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
      window.h = Math.imul(window.h ^ ch.charCodeAt(0), 16777619) >>> 0;
    }
    if ("children" in node) node.children.forEach((child, index) => {
      path.push(index);
      walk(child, node.id, path);
      path.pop();
    });
  }
  page.children.forEach((child, index) => walk(child, page.id, [index]));
  return { id: page.id, count, hidden, h, windows };
}
