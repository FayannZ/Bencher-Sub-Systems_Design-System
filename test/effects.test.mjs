import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { bencherEffects } from "@bencher/design-system";
import { bencherEffects as themeEffects } from "@bencher/design-system/theme";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const { styles, pageId } = JSON.parse(read("tokens/effects.json"));
const page = JSON.parse(read("figma/pages.json")).pages.find(p => p.id === pageId);
const snapshot = JSON.parse(read(page.nodeSnapshot));
const [light, dark] = read("styles/tokens.css").split('[data-bencher-theme="dark"]');
const shadows = ["xsmall", "small", "medium", "medium-left", "large", "xlarge", "xxlarge", "xxxlarge"];
const blurs = ["none", "small", "medium", "large", "xlarge"];

test("each effect has a bound Figma specimen and public styles in both modes", () => {
  assert.equal(bencherEffects, themeEffects);
  assert.equal(styles.length, 2 * (shadows.length + blurs.length));
  assert.equal(new Set(styles.map(s => s.id)).size, styles.length);
  assert.equal(new Set(styles.map(s => s.name)).size, styles.length);
  for (const style of styles) {
    const specimens = snapshot.layers.filter(layer => snapshot.styles[layer.style].effectStyleId === style.id);
    assert.ok(specimens.some(n => n.name === style.name || n.name.startsWith(style.name + " ·")), style.name);
    for (const n of specimens) assert.deepEqual(snapshot.styles[n.style].effects, style.effects, n.id);
  }
});

for (const mode of ["light", "dark"]) {
  const surface = bencherEffects[mode];
  const group = mode === "light" ? "Light" : "Dark";
  const variable = key => {
    const pattern = new RegExp(`--ws-${key}: ([^;]+);`);
    return (mode === "dark" && dark.match(pattern)?.[1]) || light.match(pattern)?.[1];
  };
  test(group + " shadow layers match Figma CSS order, color, alpha and geometry", () => {
    assert.deepEqual(Object.keys(surface.shadow).sort(), [...shadows].sort());
    for (const level of shadows) {
      const { effects } = styles.find(s => s.name === `Shadow/${group}/${level}`);
      const layers = surface.shadow[level].split(/, (?=-?\d+px)/);
      assert.equal(layers.length, effects.length);
      layers.forEach((layer, i) => {
        const { offset, radius, spread, color } = effects.at(-1 - i);
        const numbers = layer.match(/-?[\d.]+/g).map(Number);
        const rgb = [color.r, color.g, color.b].map(v => Math.round(v * 255));
        assert.deepEqual(numbers.slice(0, 7), [offset.x, offset.y, radius, spread, ...rgb]);
        assert.ok(Math.abs(numbers[7] - color.a) < 1e-6);
      });
      assert.equal(variable("shadow-" + level), surface.shadow[level]);
    }
  });

  test(group + " blur uses the web radius and the separate specimen overlay", () => {
    assert.deepEqual(Object.keys(surface.blur).sort(), [...blurs].sort());
    for (const [index, level] of blurs.entries()) {
      const style = styles.find(s => s.name === `Blur/${group}/${level}`);
      const radius = [0, 8, 16, 24, 40][index];
      assert.equal(style.effects[0].type, radius ? "BACKGROUND_BLUR" : "LAYER_BLUR");
      assert.equal(style.effects[0].radius, radius);
      const { backdropFilter, backgroundColor } = surface.blur[level];
      assert.equal(backdropFilter, radius ? `blur(${radius / 2}px)` : "none");
      const tint = mode === "light" ? "rgba(255, 255, 255, 0.2)" : "rgba(52, 64, 84, 0.2)";
      assert.equal(backgroundColor, radius ? tint : "transparent");
      assert.equal(variable("blur-" + level), backdropFilter);
      assert.equal(variable("blur-" + level + "-fill"), backgroundColor);
    }
  });
}
