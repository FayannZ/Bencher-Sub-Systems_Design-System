import { chromium } from "playwright-core";
import fs from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
import { designPage } from "../scripts/component-metrics.mjs";
import { build } from "esbuild";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
const b = designPage("ant-button");
const groups = ["Button", "Default Button", "Danger Button"];
const samples = [],
  masters = new Map();
for (let [index, name] of groups.entries()) {
  for (let { id, values: v } of b.components.find((c) => c.name === name).variants) {
    const node = b.nodes.get(id),
      style = b.styles[node.style],
      children = b.children.get(id);
    const only = v["Icon Only"] === "True",
      t = children.find((n) => n.type === "TEXT"),
      i = children.find((n) => n.name === "Icon");
    const props = {
      size: v.Size,
      shape: v.Shape,
      state: v.State,
      disabled: v.Disabled === "True",
      color: ["primary", "default", "danger"][index],
      variant: v.Variant,
    };
    masters.set(id, props);
    for (let slot of only ? ["only"] : ["none", "icon", "left", "right", "both"]) {
      const gap = style.itemSpacing || 0,
        extra = i.width + gap,
        lead = ["icon", "left", "both"].includes(slot),
        trail = ["right", "both"].includes(slot);
      const w = node.width + (+lead + +trail) * extra,
        h = node.height;
      const icons = only
        ? [[i.transform[0][2], i.transform[1][2], i.width, i.height]]
        : [
            ...(lead ? [[style.paddingLeft, (h - i.height) / 2, i.width, i.height]] : []),
            ...(trail ? [[w - style.paddingRight - i.width, (h - i.height) / 2, i.width, i.height]] : []),
          ];
      const label = only ? null : [t.transform[0][2] + (lead ? extra : 0), t.transform[1][2], t.width, t.height];
      samples.push({
        ...props,
        key: id + "-" + slot,
        slot,
        label: t?.text || "",
        goal: [w, h, label, icons, icons],
      });
    }
  }
}
for (const page of JSON.parse(fs.readFileSync("figma/pages.json")).pages) {
  const d = JSON.parse(fs.readFileSync(page.nodeSnapshot));
  for (const n of d.layers) {
    if (!masters.has(n.source?.id)) continue;
    const ch = d.layers.filter((t) => t.parent === n.id && t.visible),
      t = ch.find((x) => x.type === "TEXT"),
      icons = ch.filter((t) => t.name === "Icon");
    const rect = (n) => [n.transform[0][2], n.transform[1][2], n.width, n.height],
      boxes = icons.map(rect);
    const slot = !t
      ? "only"
      : icons.length > 1
        ? "both"
        : !icons.length
          ? "none"
          : rect(icons[0])[0] < rect(t)[0]
            ? "left"
            : "right";
    samples.push({
      ...masters.get(n.source.id),
      key: n.id + "-instance",
      slot,
      label: t?.text || "",
      goal: [n.width, n.height, t ? rect(t) : null, boxes, boxes],
    });
  }
}
assert.equal(new Set(samples.map((s) => s.key)).size, samples.length);

const dir = fs.mkdtempSync(join(tmpdir(), "bencher-button-matrix-"));
const serve = async (page) =>
  page.route("http://localhost/**", (r) => {
    const name = new URL(r.request().url()).pathname.slice(1);
    return r.fulfill({ path: resolve(dir, name) });
  });
const cases = samples;
const designed = b.components.flatMap((f) => f.variants || []).filter((v) => v.values["Icon Only"] != null);
assert.deepEqual(new Set(masters.keys()), new Set(designed.map((v) => v.id)), "Unmapped Figma Button variants");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
try {
  // Resolve the same public tarball and peer dependencies as a product project.
  const pack = JSON.parse(
    execFileSync("npm", ["pack", "--json", "--pack-destination", dir], { encoding: "utf8" }),
  )[0];
  const target = join(dir, "node_modules/@bencher/design-system");
  fs.mkdirSync(target, { recursive: true });
  execFileSync("tar", ["-xf", join(dir, pack.filename), "--strip-components=1", "-C", target]);
  for (const name of ["react", "react-dom", "antd"])
    fs.symlinkSync(resolve("node_modules", name), join(dir, "node_modules", name), "dir");
  fs.copyFileSync("test/button-matrix.tsx", join(dir, "button-matrix.tsx"));
  await build({
    entryPoints: [join(dir, "button-matrix.tsx")],
    outdir: dir,
    bundle: true,
    format: "esm",
    splitting: true,
    jsx: "automatic",
    conditions: ["browser"],
    loader: { ".woff2": "file", ".woff": "file", ".ttf": "file" },
    define: { "process.env.NODE_ENV": '"production"' },
  });
  fs.writeFileSync(
    join(dir, "probe.html"),
    '<!doctype html><meta charset="UTF-8"><link rel="stylesheet" href="button-matrix.css"><div id="root"></div><script type="module" src="button-matrix.js"></script>',
  );
  await Promise.all(
    ["light", "dark-custom", "dark", "light-custom"].map(async (mode) => {
      const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
      await serve(page);
      await page.addInitScript(
        (data) => {
          window.samples = data;
        },
        samples.map(({ goal, ...props }) => props),
      );
      await page.goto("http://localhost/probe.html#" + mode);
      await page.waitForFunction(
        () =>
          document.querySelectorAll("[data-k]").length === window.samples.length &&
          !document.querySelector("[data-bencher-loading]"),
      );
      await page.evaluate(() => document.fonts.ready);
      let cdp = await page.context().newCDPSession(page);
      await cdp.send("DOM.enable");
      await cdp.send("CSS.enable");
      const { root } = await cdp.send("DOM.getDocument");
      for (let state of ["hover", "active"]) {
        let { nodeIds } = await cdp.send("DOM.querySelectorAll", {
          nodeId: root.nodeId,
          selector: "[data-phase=" + state + "]",
        });
        for (let i = 0; i < nodeIds.length; i += 50)
          await Promise.all(
            nodeIds.slice(i, i + 50).map((nodeId) =>
              cdp.send("CSS.forcePseudoState", {
                nodeId,
                forcedPseudoClasses: state === "active" ? ["hover", "active"] : ["hover"],
              }),
            ),
          );
      }
      const data = await page.evaluate(async () => {
        await document.fonts.ready;
        const rect = (r, b) => [r.x - b.x, r.y - b.y, r.width, r.height];
        return [...document.querySelectorAll("[data-k]")].map((e) => {
          const b = e.getBoundingClientRect(),
            icon = [...e.querySelectorAll("[data-bencher-icon]")];
          let label = null;
          if (e.textContent) {
            const t = [...e.children].find((n) => n.textContent);

            const r = t.getBoundingClientRect();
            label = rect(r, b);
            if (t.querySelector("[data-bencher-icon]")) {
              label = rect(t.firstElementChild.getBoundingClientRect(), b);
            }
          }
          return [
            b.width,
            b.height,
            label,
            icon.map((n) => rect(n.getBoundingClientRect(), b)),
            icon.map((n) => rect((n.querySelector("svg,[data-bencher-glyph]") || n).getBoundingClientRect(), b)),
          ];
        });
      });
      const diffs = samples
        .map((s, i) => [s.key, s.goal, data[i]])
        .filter(([, a, b]) => JSON.stringify(a) !== JSON.stringify(b));

      assert.equal(diffs.length, 0, mode + " geometry " + JSON.stringify(diffs.slice(0, 3)));
      await page.close();
      console.log(mode, cases.length, "static checks");
      {
        const samples = cases.filter((x) => x.state === "default" || x.key.endsWith("-instance"));

        const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
        await serve(page);
        await page.addInitScript(
          (data) => {
            window.samples = data;
          },
          samples.map(({ goal, ...p }) => p),
        );
        await page.goto("http://localhost/probe.html#" + mode);
        await page.waitForFunction(
          () =>
            document.querySelectorAll("[data-k]").length === window.samples.length &&
            !document.querySelector("[data-bencher-loading]"),
        );
        await page.evaluate(async () => {
          await document.fonts.ready;
          window.nodes = Array.from(document.querySelectorAll("[data-k]"));
          window.start = (i) => {
            const e = nodes[i],
              box = e.getBoundingClientRect();
            if (box.y < 15 || box.bottom > 885) e.scrollIntoView({ block: "center" });
            const first = e.getBoundingClientRect(),
              list = [
                e,
                e.nextElementSibling,
                ...e.querySelectorAll("[data-bencher-icon],svg"),
                ...[...e.children].filter((c) => c.textContent),
              ];
            const read = () => {
              const origin = e.parentElement.getBoundingClientRect();
              return list.flatMap((n) => {
                const r = n.getBoundingClientRect();
                return [r.x - origin.x, r.y - origin.y, r.width, r.height];
              });
            };
            const base = read();
            let max = 0,
              frames = 0,
              id;
            function measure() {
              frames++;
              read().forEach((v, k) => {
                max = Math.max(max, Math.abs(v - base[k]));
              });
            }
            function tick() {
              measure();
              id = requestAnimationFrame(tick);
            }
            tick();
            window.phase = () => {
              measure();
              return [e.matches(":hover"), e.matches(":active"), Number(e.dataset.hit || 0)];
            };
            window.tab = () => {
              measure();
              e.previousElementSibling.focus({ preventScroll: true });
            };
            window.focused = () => {
              measure();
              return (
                e.matches(":focus-visible") &&
                (getComputedStyle(e).outlineStyle !== "none" || getComputedStyle(e).boxShadow !== "none")
              );
            };
            window.end = () => {
              measure();
              cancelAnimationFrame(id);
              return { max, frames, hits: Number(e.dataset.hit || 0), blur: e !== document.activeElement };
            };
            return [first.x + first.width / 2, first.y + first.height / 2];
          };
        });
        const rows = [];
        for (let i = 0; i < samples.length; i++) {
          const s = samples[i],
            [x, y] = await page.evaluate((i) => window.start(i), i);
          await page.mouse.move(x, y);
          const hover = await page.evaluate(() => phase());
          await page.mouse.down();
          const active = await page.evaluate(() => phase());
          await page.mouse.up();
          const release = await page.evaluate(() => phase());
          await page.mouse.move(0, 0);
          const out = await page.evaluate(() => phase());
          await page.evaluate(() => tab());
          await page.keyboard.press("Tab");
          const focus = await page.evaluate(() => focused());
          if (!s.disabled) {
            await page.keyboard.press(i % 2 ? "Space" : "Enter");
            await page.keyboard.press("Shift+Tab");
          }
          const r = await page.evaluate(() => end());
          const ok =
            hover[0] &&
            !out[0] &&
            !release[1] &&
            r.max === 0 &&
            r.blur &&
            (s.disabled ? !focus && !r.hits : active[1] && focus && r.hits === 2);
          rows.push({ key: s.key, hover, active, release, out, focus, ...r, ok });
          if (!ok && rows.filter((v) => !v.ok).length < 3) console.log(rows.at(-1));
        }
        if (process.env.BENCHER_REPORT_DIR) {
          fs.writeFileSync(
            join(process.env.BENCHER_REPORT_DIR, mode + "-buttons.json"),
            JSON.stringify({ samples: cases, measurements: data, rows }),
          );
        }
        const failures = rows.filter((v) => !v.ok);
        assert.equal(failures.length, 0, mode + " interactions " + JSON.stringify(failures.slice(0, 3)));
        console.log(mode, rows.length, "real interactions");
        await page.close();
      }
    }),
  );
} finally {
  await browser.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
