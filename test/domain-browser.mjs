import assert from "node:assert/strict";
import { designPage } from "../scripts/component-metrics.mjs";

export async function checkDomains(page, mode) {
  const { nodes, children, styles } = designPage("ant-icon");
  const icons = [...nodes.values()].filter(n => n.type === "COMPONENT" && n.name.startsWith("Pixel Duotone/Domain/"))
    .map(n => ({
      name: "pixel-duotone/domain/" + n.name.split("/").at(-1),
      paths: children.get(n.id).map(v => ({ transform: v.transform, paths: styles[v.style].vectorPaths })),
    }));
  assert.equal(icons.length, 15);
  await page.waitForFunction(() => document.querySelectorAll("[data-bencher-glyph] svg").length === 15);
  const errors = await page.evaluate(({ icons, palette }) => {
    // Compare all 784 pixels, including transparent padding, to the two local Figma paths.
    function pixels(draw) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 28;
      const ctx = canvas.getContext("2d");
      draw(ctx);
      return ctx.getImageData(0, 0, 28, 28).data;
    }
    return icons.flatMap(({ name, paths }) => {
      const glyph = document.querySelector('[data-bencher-glyph="' + name + '"]');
      const box = glyph?.getBoundingClientRect();
      if (!box || box.width !== 28 || box.height !== 28) return [name + " dimensions"];
      const expected = pixels(ctx => paths.forEach(({ transform: [a, b], paths }, i) => {
        ctx.setTransform(a[0], b[0], a[1], b[1], a[2], b[2]);
        ctx.fillStyle = palette[i];
        for (const path of paths) ctx.fill(new Path2D(path.data), path.windingRule === "EVENODD" ? "evenodd" : "nonzero");
      }));
      const actual = pixels(ctx => glyph.querySelectorAll("svg path").forEach(path => {
        ctx.fillStyle = getComputedStyle(path).fill;
        ctx.fill(new Path2D(path.getAttribute("d")));
      }));
      return actual.some((v, i) => v !== expected[i]) ? [name + " pixels"] : [];
    });
  }, { icons, palette: mode === "dark" ? ["#F2F6FC", "#8BB4FF"] : ["#1F1F1F", "#1769FF"] });
  assert.deepEqual(errors, [], mode + " domain icons");
  console.log(mode, icons.length, "domain icons match the Figma vectors");
}
