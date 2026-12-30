import { checkDomains } from "./domain-browser.mjs";
import { checkVisibility } from "./visibility-browser.mjs";
import { checkNavigation } from "./navbar-browser.mjs";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import { designPage } from "../scripts/component-metrics.mjs";

const buttons = designPage("ant-button");
const variants = [];
for (const [name, color] of [["Button", "primary"], ["Default Button", "default"], ["Danger Button", "danger"]]) {
  for (const { id, values } of buttons.components.find(c => c.name === name).variants) {
    const node = buttons.nodes.get(id);
    const slots = buttons.children.get(id).filter(n => n.name === "Icon");
    const only = values["Icon Only"] === "True";
    const label = buttons.children.get(id).find(n => n.type === "TEXT");
    variants.push({ id, color, variant: values.Variant, shape: values.Shape, size: values.Size, disabled: values.Disabled === "True",
      text: label?.text, plain: label && [node.width, node.height, label.transform[0][2], label.width],
      only, state: values.State, expected: { slots: slots.map(n => n.width), height: node.height,
        radius: values.Shape === "default" ? buttons.styles[node.style].cornerRadius : "full",
        ...(only ? { width: node.width } : {
          font: buttons.firstText(node).fontSize,
          gaps: [buttons.styles[node.style].itemSpacing, buttons.styles[node.style].itemSpacing],
        }) } });
  }
}

const chineseButtons = buttons.components.find(c => c.name === "中文按钮 · Button CN").variants.map(({ id, values }) => {
  const instance = buttons.children.get(id).find(n => n.type === "INSTANCE");
  const source = variants.find(v => v.id === instance.source.id);
  const label = buttons.children.get(instance.id).find(n => n.type === "TEXT");
  const run = buttons.firstText(label);
  const weight = run.fontName.variationSettings.wght;
  assert.equal(source.size, values.Size, id);
  assert.equal(weight, values.Size === "large" ? 500 : 400, id);
  if (values.Size === "large") assert.equal(run.boundVariables.fontWeight.id, "VariableID:387:835", id);
  return { id, instanceId: instance.id, size: source.size, color: source.color, variant: source.variant, text: label.text,
    expected: [instance.width, instance.height, label.transform[0][2], label.width, false,
      run.fontSize, run.lineHeight.value, weight] };
});
assert.equal(chineseButtons.length, 21);

// Include real labels such as Chinese with numbers, punctuation, Latin text or arrows.
const textVariants = variants.filter(v => !v.only);
assert.equal(textVariants.length, 432);
const plainButtons = [...textVariants];
const byMaster = new Map(textVariants.map(v => [v.id, v]));
const chineseIds = new Set(chineseButtons.map(b => b.instanceId));
const brand = JSON.parse(readFileSync(new URL("../figma/nodes/bencher-design.json", import.meta.url)));
for (const layers of [[...buttons.nodes.values()], brand.layers]) {
  for (const node of layers) {
    if (node.type !== "INSTANCE" || chineseIds.has(node.id)) continue;
    const source = byMaster.get(node.source?.id);
    if (!source) continue;
    const visible = layers.filter(child => child.parent === node.id && child.visible);
    if (visible.length !== 1 || visible[0].type !== "TEXT") continue;
    const [label] = visible;
    plainButtons.push({ ...source, id: node.id, text: label.text,
      plain: [node.width, node.height, label.transform[0][2], label.width] });
  }
}
assert.equal(plainButtons.length - textVariants.length, 18, "Button and brand page text examples");

// Look up the actual Figma nodes independently of the generator, including hidden slots.
const pages = new Map();
function nodeValue(slug, id, field = "height") {
  if (!pages.has(slug)) pages.set(slug, designPage("ant-" + slug));
  const page = pages.get(slug);
  const node = page.nodes.get(id);
  assert.ok(node, "Missing " + slug + " node " + id);
  if (field === "fontSize") return page.firstText(node).fontSize;
  return node[field] ?? page.styles[node.style][field];
}
const tabIds = ["2:77240", "2:77088", "2:77164"];
const expected = {
  input: nodeValue("input", "2:56877"), inputLarge: nodeValue("input", "2:56885"),
  pickerSmall: nodeValue("datepicker", "2:84227"), pickerLarge: nodeValue("datepicker", "2:84205"),
  select: nodeValue("select", "2:78848"), menu: nodeValue("menu", "2:71470"), tag: nodeValue("tag", "2:81230"),
  alert: nodeValue("alert", "2:82172"), alertDescription: nodeValue("alert", "2:82256"), alertCustom: nodeValue("alert", "2:82172"),
  alertAction: nodeValue("alert", "2:82170"), modalClose: nodeValue("modal", "2:81754"),
  compact: nodeValue("button", "2:49791"), standalone: nodeValue("icon", "2:82566"), explicit: 23, override: 19,
  tabsSmall: nodeValue("tabs", tabIds[0]), tabsMiddle: nodeValue("tabs", tabIds[1]), tabsLarge: nodeValue("tabs", tabIds[2]),
  tabFonts: tabIds.map(id => nodeValue("tabs", id, "fontSize")), switch: nodeValue("switch", "2:86517"),
  checkbox: nodeValue("checkbox", "2:83530"), pagination: nodeValue("pagination", "2:82971"), card: nodeValue("card", "2:79829"),
  empty: nodeValue("empty", "2:86849"), heading: nodeValue("typography", "2:70795", "fontSize"), form: nodeValue("form", "2:73331", "fontSize"),
  sidebar: nodeValue("layout", "2:47703", "width"), header: nodeValue("layout", "2:47745"), columns: 12 / 24,
  tablePadding: nodeValue("table", "2:59920", "paddingLeft"), messageIcon: nodeValue("message", "2:86789"),
  popconfirm: nodeValue("components-overview", "I2:22266;296:14718"),
};

const dir = mkdtempSync(join(tmpdir(), "bencher-consumer-"));
let browser;
try {
  // Install the real tarball. Peer dependencies are supplied by this isolated consumer.
  const pack = JSON.parse(execFileSync("npm", ["pack", "--json", "--pack-destination", dir], { encoding: "utf8" }))[0];
  const dest = join(dir, "node_modules/@bencher/design-system");
  mkdirSync(dest, { recursive: true });
  execFileSync("tar", ["-xf", join(dir, pack.filename), "--strip-components=1", "-C", dest]);
  for (const name of ["antd", "react", "react-dom", "@types"]) symlinkSync(resolve("node_modules", name), join(dir, "node_modules", name), "dir");
  writeFileSync(join(dir, "app.tsx"), readFileSync("test/browser-app.tsx"));
  execFileSync(process.execPath, [resolve("node_modules/typescript/bin/tsc"), "--strict", "--skipLibCheck",
    "--noEmit", "--target", "ES2022", "--module", "ESNext", "--moduleResolution", "Bundler",
    "--jsx", "react-jsx", "--noUncheckedSideEffectImports", join(dir, "app.tsx")], { stdio: "inherit" });
  await build({ stdin: { contents: readFileSync("test/browser-app.tsx", "utf8"), loader: "tsx", resolveDir: dir },
    bundle: true, minify: true, loader: { ".woff2": "file", ".ttf": "file" }, outfile: join(dir, "app.js"), define: { "process.env.NODE_ENV": '"production"' } });
  writeFileSync(join(dir, "index.html"), '<!doctype html><link rel="stylesheet" href="app.css"><div id="root"></div><script src="app.js"></script>');
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
  await checkVisibility(browser, pathToFileURL(join(dir, "index.html")).href);
  await checkNavigation(browser, pathToFileURL(join(dir, "index.html")).href);
  for (const mode of ["light", "dark"]) {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.addInitScript(data => { window.variants = data; }, variants);
    await page.addInitScript(data => { window.plainButtons = data; }, plainButtons);
    const url = pathToFileURL(join(dir, "index.html")).href;
    const checkTitle = async (selector, id) => {
      const actual = await page.locator(selector).evaluate(el => {
        const s = getComputedStyle(el);
        return [parseFloat(s.fontSize), parseFloat(s.lineHeight), Number(s.fontWeight)];
      });
      const modal = pages.get("modal");
      const run = modal.firstText(modal.nodes.get(id));
      assert.deepEqual(actual, [run.fontSize, run.lineHeight.value, run.fontName.variationSettings.wght], selector);
    };
    await page.addInitScript(data => { window.chineseButtons = data; }, chineseButtons);
    const brandPage = JSON.parse(readFileSync("figma/nodes/brand-components.json", "utf8"));
    const titles = brandPage.layers.filter(n => n.parent === "808:830" || n.id === "809:777" || n.id === "809:796");
    await page.goto(url + "?titles#" + mode);
    await page.locator("#titles h1").last().waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(image => image.decode()));
    });
    const headings = await page.locator("#titles h1").evaluateAll(nodes => nodes.map(h => {
      const rect = h.getBoundingClientRect();
      const text = h.querySelector("span").getBoundingClientRect();
      const marker = h.querySelector("img");
      const bar = marker.getBoundingClientRect();
      const style = getComputedStyle(h.querySelector(".bencher-cjk"));
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = bar.width;
      ctx.drawImage(marker, 0, 0, bar.width, 4);
      const pixels = ctx.getImageData(0, 0, bar.width, 4).data;
      return {
        text: h.textContent, geometry: [rect.width, rect.height, text.x - rect.x, text.y - rect.y,
          text.height, bar.x - rect.x, bar.y - text.bottom, bar.width, bar.height],
        font: [style.fontSize, style.lineHeight, style.fontWeight, style.color],
        pixels: Array.from(pixels), decorations: h.querySelectorAll("canvas, img").length,
      };
    }));
    assert.equal(headings.length, 8);
    assert.equal(titles.length, headings.length);
    for (const [index, heading] of headings.entries()) {
      const narrow = index === 6;
      if (narrow) assert.equal(heading.text, "项目成员权限管理");
      const variant = titles.find(n => narrow ? n.id === "809:777" : index === 7
        ? n.id === "809:796" : n.name === "标题=" + heading.text);
      assert.ok(variant, heading.text);
      assert.deepEqual(heading.geometry, [variant.width, variant.height, 0, 0, narrow ? 80 : 40, 0, 2, variant.width, 4], variant.id);
      assert.deepEqual(heading.font, ["28px", "40px", "700", mode === "dark" ? "rgb(255, 255, 255)" : "rgba(0, 0, 0, 0.88)"]);
      assert.equal(heading.decorations, 1);
      const owner = variant.id;
      const marker = brandPage.layers.find(l => l.parent === owner && l.source?.id === "805:766");
      const group = brandPage.layers.find(l => l.parent === marker.id);
      // Figma exports fractional grid tracks at float32 precision.
      assert.ok(Math.abs(group.width - variant.width / 2) <= variant.width / 2 * 2 ** -23, marker.id);
      // Check pixel centres away from fractional vector edges. The two
      // square cells and their gaps must stay fixed as the rule grows.
      for (let i = 0; i < variant.width * 4; i++) {
        const x = i % variant.width;
        const end = variant.width / 2;
        if ([end - 16, end - 12, end - 8, end - 4, end].some(edge => x < edge && x + 1 > edge)) continue;
        const expected = x < end - 16 ? [23, 105, 255, 255]
          : x >= end - 12 && x < end - 8 ? [132, 175, 255, 255]
          : x >= end - 4 && x < end ? [208, 225, 255, 255] : [0, 0, 0, 0];
        const rgba = heading.pixels.slice(i * 4, i * 4 + 4);
        assert.ok(rgba.every((v, c) => Math.abs(v - expected[c]) <= (c === 3 ? 0 : 1)), variant.id + " pixel " + i + " " + rgba);
      }
    }
    // Under 48px of text, each tail pair and the stem share one third
    // of the painted half. At and above the breakpoint each pair caps at 8px.
    const stripes = await page.locator("#titles h1 img").first().evaluate(image =>
      [12, 24, 36, 48, 60].map(width => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0, width, 4);
        return Array.from(ctx.getImageData(0, 1, width, 1).data).filter((_, i) => i % 4 === 3);
      }));
    for (const alpha of stripes) {
      const end = alpha.length / 2;
      const unit = Math.min(4, end / 6);
      assert.deepEqual(alpha, alpha.map((_, x) =>
        x < end - 4 * unit || (x >= end - 3 * unit && x < end - 2 * unit) ||
        (x >= end - unit && x < end) ? 255 : 0), "pixel bar at " + alpha.length + "px");
    }
    const wrap = page.locator("#titles h1").nth(6);
    for (const [available, longest] of [[125, 112], [250, 224], [112, 112]]) {
      await wrap.evaluate((h, width) => { h.parentElement.style.width = width + "px"; }, available);
      await page.waitForFunction(([width, line]) => {
        const h = document.querySelectorAll("#titles h1")[6];
        return h.parentElement.offsetWidth === width && h.querySelector("img").getBoundingClientRect().width === line;
      }, [available, longest]);
    }
    console.log(mode, "six page titles, long title and narrow wrap match Figma");
    await page.goto(url + "?buttons#" + mode);
    await page.locator("#previous-page [data-bencher-icon]").waitFor();
    await page.waitForFunction(() => !document.querySelector("[data-bencher-loading]"));
    await page.evaluate(() => document.fonts.ready);
    const chinese = await page.locator("[data-cn]").evaluateAll(nodes => nodes.map(el => {
      const css = getComputedStyle(el.querySelector(".bencher-btn-cjk"));
      const b = el.getBoundingClientRect(), t = el.firstElementChild.getBoundingClientRect();
      return [b.width, b.height, t.left - b.left, t.width, el.scrollWidth > el.clientWidth,
        parseFloat(css.fontSize), parseFloat(css.lineHeight), Number(css.fontWeight)];
    }));
    assert.deepEqual(chinese, chineseButtons.map(b => b.expected), mode + " Chinese Button variants");
    const widths = await page.locator("#short-button, #block-button, #custom-padding").evaluateAll(nodes =>
      nodes.map(n => n.getBoundingClientRect().width));
    assert.deepEqual(widths, [62, 300, 106], mode + " two characters, block and padding overrides");
    const mixed = await page.locator("#mixed-button").evaluate(el =>
      [el, ...el.querySelectorAll(".bencher-btn-cjk, .bencher-numeric")].map(n => getComputedStyle(n).fontWeight));
    assert.deepEqual(mixed, ["400", "500", "400", "500"]);
    const wrapped = page.locator("#wrapped-button .bencher-btn-cjk");
    assert.equal(await wrapped.textContent(), "保存，继续");
    assert.equal(await wrapped.evaluate(el => getComputedStyle(el).fontWeight), "500");

    // Exercise the real pointer path as well as the complete simulated variant matrix.
    const previous = page.locator("#previous-page");
    await previous.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    const measurePrevious = () => previous.evaluate(el => {
      const button = el.getBoundingClientRect();
      const icon = el.querySelector("[data-bencher-icon]").getBoundingClientRect();
      const label = el.querySelector(".bencher-btn-cjk").getBoundingClientRect();
      return [button.width, button.height, icon.width, icon.height, label.x - button.x];
    });
    const resting = await measurePrevious();
    assert.deepEqual(resting, [102, 40, 16, 16, 39]);
    await previous.hover();
    assert.deepEqual(await measurePrevious(), resting, mode + " hover must not move the icon or label");
    await page.mouse.down();
    assert.deepEqual(await measurePrevious(), resting, mode + " active must preserve button geometry");
    await page.mouse.up();
    await page.mouse.move(0, 0);
    assert.deepEqual(await measurePrevious(), resting, mode + " pointer exit must restore button geometry");
    console.log(mode, chinese.length, "Chinese Button variants and pointer geometry passed");
    await page.goto(url + "?alerts#" + mode);
    const alerts = page.locator('[role="alert"]');
    await alerts.nth(23).waitFor({ state: "attached" });
    await page.evaluate(async () => { await document.fonts.ready; });
    const layouts = await alerts.evaluateAll(items => items.map(item => {
      const box = item.getBoundingClientRect();
      const rect = part => {
        const r = item.querySelector('[class*="-alert-' + part + '"]').getBoundingClientRect();
        return [r.left - box.left, r.top - box.top, r.width, r.height].map(Math.round);
      };
      const layout = [box.width, box.height, getComputedStyle(item).padding];
      if (item.className.includes("-alert-with-description")) {
        layout.push(rect("icon"), rect("title"), rect("description"), rect("actions"),
          getComputedStyle(item.querySelector("button")).lineHeight);
      }
      return layout;
    }));
    assert.equal(layouts.length, 24);
    for (const [i, layout] of layouts.entries()) {
      assert.deepEqual(layout, i < 12 ? [360, 40, "8px 12px"] :
        [360, 130, "16px", [16, 16, 24, 24], [52, 16, 236, 24], [52, 48, 236, 66], [288, 16, 56, 24], "22px"],
        mode + " Alert variant " + i);
    }
    console.log(mode, layouts.length, "Alert variants including action and line wrapping passed");
    await page.goto(url + "?confirm#" + mode);
    await checkTitle(".wt-modal-confirm-title", "2:81704");
    const offset = await page.locator(".wt-modal-confirm-body > .anticon").evaluate(el =>
      parseFloat(getComputedStyle(el).marginTop) + el.offsetHeight / 2);
    assert.equal(offset, nodeValue("modal", "2:81704") / 2);
    await page.goto(url + "#" + mode);
    await page.locator("[data-id]").last().waitFor({ state: "attached" });
    await page.waitForFunction(() => !document.querySelector("[data-bencher-loading]"));
    const primary = page.locator("#brand-primary");
    const input = primary.locator("input.ant-input");
    // The open Modal example also requests focus on mount.
    await page.waitForFunction(() => document.documentElement.dataset.modalReady === "true");
    await checkTitle(".ant-modal-title", "2:81681");
    const header = await page.locator(".ant-modal-header").evaluate(el =>
      el.offsetHeight + parseFloat(getComputedStyle(el).marginBottom));
    assert.equal(header, nodeValue("modal", "2:81680"));
    await input.focus();
    const swatches = JSON.parse(readFileSync("tokens/brand.json"));
    const modeId = swatches.collection.modes.find(m => m.name.toLowerCase() === mode).modeId;
    function rgb(variable) {
      const c = variable.valuesByMode[modeId];
      if (c.type === "VARIABLE_ALIAS") return rgb(swatches.variables.find(v => v.id === c.id));
      return "rgb(" + [c.r, c.g, c.b].map(v => Math.round(v * 255)).join(", ") + ")";
    }
    const color = name => rgb(swatches.variables.find(v => v.name === name));
    const expectedPrimary = color("colorPrimary");
    assert.equal(await primary.locator(".brand-identity").evaluate(el => getComputedStyle(el).color), color("identity/blue"));
    assert.equal(await primary.locator(".ant-btn-primary").evaluate(el => getComputedStyle(el).color), color("colorOnPrimary"));
    for (const [selector, field] of [
      [".brand-base", "color"], [".workspace-primary", "color"],
      [".ant-btn-primary", "backgroundColor"], ["a.ant-typography", "color"],
      ["input.ant-input", "borderTopColor"], [".ant-tabs-ink-bar", "backgroundColor"],
      [".ant-tabs-tab-active .ant-tabs-tab-btn", "color"], [".ant-menu-item-selected", "color"],
      [".ant-switch-checked", "backgroundColor"], [".ant-checkbox-checked", "backgroundColor"],
      [".ant-pagination-item-active a", "color"],
    ]) {
      const target = primary.locator(selector);
      await page.waitForFunction(({ selector, field, expectedPrimary }) => {
        const el = document.querySelector("#brand-primary " + selector);
        return el && getComputedStyle(el)[field] === expectedPrimary;
      }, { selector, field, expectedPrimary }, { timeout: 4000 }).catch(async () => {
        throw Error(mode + " " + selector + " " + field + " expected " + expectedPrimary + " saw " +
          await target.evaluate((el, prop) => getComputedStyle(el)[prop], field));
      });
      assert.equal(await target.evaluate((el, prop) => getComputedStyle(el)[prop], field),
        expectedPrimary, mode + " " + selector + " " + field);
    }
    await input.blur();

    const effects = await page.locator("#effects > div").evaluateAll(rows =>
      rows.map(row => [...row.children].map(el => {
        const { boxShadow, backdropFilter, backgroundColor } = getComputedStyle(el);
        return [boxShadow, backdropFilter, backgroundColor];
      })));
    assert.equal(effects.length, 13);
    for (const [inline, css] of effects) assert.deepEqual(css, inline, mode + " CSS and TS effects");
    assert.equal(effects.filter(([[shadow]]) => shadow !== "none").length, 8);
    assert.equal(effects.filter(([[, filter]]) => filter !== "none").length, 4);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument");
    await page.evaluate(async () => {
      await document.fonts.load('14px Inter', 'Review');
      await document.fonts.load('14px "Noto Sans SC"', '复核说明');
      await document.fonts.ready;
    });
    const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: "#bilingual" });
    const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
    for (const family of ["Inter", "Noto Sans SC"]) {
      assert.ok(fonts.some(f => f.isCustomFont && f.familyName.includes(family) && f.glyphCount), JSON.stringify(fonts));
    }
    async function checkFace(selector, postscript) {
      const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector });
      const { fonts } = await cdp.send("CSS.getPlatformFontsForNode", { nodeId });
      assert.ok(fonts.some(f => f.isCustomFont && f.postScriptName.includes(postscript) && f.glyphCount), selector + JSON.stringify(fonts));
    }
    await page.evaluate(() => document.fonts.ready);
    await checkFace("#lang-large .bencher-btn-cjk", "NotoSansSC");
    await checkFace("#lang-large .bencher-numeric", "GeistMono");
    assert.equal(await page.locator("#lang-large .bencher-btn-cjk").evaluate(el => getComputedStyle(el).fontWeight), "500");
    for (const face of ["Square", "Grid", "Circle", "Triangle", "Line"]) {
      const selector = '[data-face="' + face + '"]';
      await checkFace(selector, "GeistPixel-" + face);
      const bounds = await page.locator(selector).boundingBox();
      assert.deepEqual([Math.round(bounds.width), bounds.height], [283, 56]);
    }
    const inspected = await page.locator("#type-samples img").evaluateAll(async images => Promise.all(images.map(async img => {
      await img.decode();
      return [img.naturalWidth, img.naturalHeight, img.src];
    })));
    assert.equal(new Set(inspected.map(a => a[2])).size, 10);
    for (const [width, height] of inspected) assert.deepEqual([width, height], [480, 232]);
    const dateInput = page.locator("#native-icons .ant-picker input");
    await dateInput.evaluate(el => { el.focus(); el.click(); });
    await page.locator(".ant-picker-dropdown th").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const [selector, font] of [[".ant-picker-dropdown th", "Inter"], [".ant-picker-dropdown td .ant-picker-cell-inner", "GeistMono"]]) {
      await checkFace(selector, font);
      assert.equal(await page.locator(selector).first().evaluate(el => getComputedStyle(el).fontSize), "14px");
    }
    const calendar = await page.locator(".ant-picker-dropdown:visible .ant-picker-panel-container").first().evaluate(el => {
      // The opening transition scales the screen rectangle but leaves layout intact.
      const style = getComputedStyle(el);
      return [parseFloat(style.width), parseFloat(style.height)];
    });
    assert.deepEqual(calendar, ["width", "height"].map(field => nodeValue("datepicker", "I2:83701;2:84000", field)));
    const arrows = await page.locator(".ant-picker-header > button > span").evaluateAll(nodes => nodes.map(n => {
      const style = getComputedStyle(n);
      return [style.width, style.height, style.transform, style.maskImage];
    }));
    assert.equal(arrows.length, 4);
    assert.equal(new Set(arrows.map(a => a[3])).size, 4);
    for (const [w, h, transform, mask] of arrows) {
      assert.deepEqual([w, h, transform], ["12px", "12px", "none"]);
      assert.match(mask, /data:image\/svg\+xml/);
    }
    await dateInput.press("Escape");
    await page.locator(".ant-picker-dropdown th").first().waitFor({ state: "hidden" });
    for (const [size, expected] of [["sm", [16, 0, 44, 14, 0]], ["md", [20, 24, 56, 16, 1]], ["lg", [24, 32, 68, 18, 1]]]) {
      const card = page.locator("#card-" + size);
      const actual = await card.evaluate(el => {
        const css = selector => getComputedStyle(selector ? el.querySelector(selector) : el);
        return [css().borderTopLeftRadius, css(".ant-card-body").paddingLeft, css(".ant-card-head").height,
          css(".ant-card-head").fontSize, css().borderTopWidth].map(v => parseFloat(v));
      });
      assert.deepEqual(actual, expected, mode + " " + size + " Card");
    }
    const large = page.locator("#card-lg");
    const shadow = await large.evaluate(el => getComputedStyle(el).boxShadow);
    assert.equal(shadow.match(/rgba?\(/g)?.length, 2);
    // The modal fixture intentionally stays open over the other examples.
    const cardNode = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: "#card-lg" });
    await cdp.send("CSS.forcePseudoState", { nodeId: cardNode.nodeId, forcedPseudoClasses: ["hover"] });
    await large.evaluate(el => getComputedStyle(el).boxShadow);
    await large.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
    assert.notEqual(await large.evaluate(el => getComputedStyle(el).boxShadow), shadow);
    await large.evaluate(el => el.click());
    assert.equal(await large.locator(".ant-card-meta-title").innerText(), "Clicked");
    for (const state of ["hover", "active"]) {
      const { nodeIds } = await cdp.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: '[data-state="' + state + '"]' });
      for (let i = 0; i < nodeIds.length; i += 40) await Promise.all(nodeIds.slice(i, i + 40).map(nodeId =>
        cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: state === "active" ? ["active", "hover"] : ["hover"] })));
    }
    // Compare fractional DOM geometry directly, including the hidden-icon case.
    const plain = await page.locator("[data-plain]").evaluateAll(nodes => nodes.map(el => {
      const b = el.getBoundingClientRect(), t = el.firstElementChild.getBoundingClientRect();
      return [el.dataset.plain, b.width, b.height, t.left - b.left, t.width, el.scrollWidth > el.clientWidth];
    }));
    assert.equal(plain.length, plainButtons.length);
    for (const [i, v] of plainButtons.entries()) {
      assert.deepEqual(plain[i], [v.id, ...v.plain, false], mode + " text-only Button " + v.id);
    }
    console.log(mode, plain.length, "text-only Button variants and instances passed");
    const actual = await page.locator("[data-id]").evaluateAll(nodes => nodes.map(node => {
      const icons = [...node.querySelectorAll("[data-bencher-icon]")].map(n => n.getBoundingClientRect());
      const { width, height } = node.getBoundingClientRect();
      const r = parseFloat(getComputedStyle(node).borderTopLeftRadius);
      const metrics = { id: node.dataset.id, shadow: getComputedStyle(node).boxShadow, slots: icons.map(icon => icon.width), height,
        radius: r >= height / 2 ? "full" : r };
      if (!node.textContent) return { ...metrics, width };
      const label = node.querySelector("[data-bencher-button-label]").getBoundingClientRect();
      const gaps = [label.left - icons[0].right, icons[1].left - label.right];
      return { ...metrics, font: parseFloat(getComputedStyle(node).fontSize), gaps };
    }));
    // Check the same real controls with a hidden ancestor. A hidden button can
    // still paint a child path even when the button itself has no visible box.
    const internal = page.locator(".ant-modal .ant-btn-color-primary, #brand-primary .ant-btn-primary");
    assert.ok(await internal.count() >= 2);
    assert.ok(await internal.evaluateAll(nodes => nodes.every(n => getComputedStyle(n).boxShadow === "none")));
    const leaked = await page.evaluate(() => {
      const prev = document.body.style.visibility;
      document.body.style.visibility = "hidden";
      const leaks = [...document.querySelectorAll("svg[data-icon] path")].filter(path =>
        getComputedStyle(path.parentElement).visibility === "hidden" && getComputedStyle(path).visibility === "visible");
      document.body.style.visibility = prev;
      return leaks.map(path => path.closest("svg").dataset.icon);
    });
    assert.deepEqual(leaked, []);
    const mismatches = [];
    assert.equal(actual.length, variants.length);
    for (let i = 0; i < actual.length; i++) {
      const { id, shadow, ...measured } = actual[i];
      if (variants[i].color === "primary") {
        assert.equal(shadow, "none", id + " primary shadow");
        assert.deepEqual(buttons.styles[buttons.nodes.get(id).style].effects ?? [], [], id);
      }
      const expected = variants[i].expected;
      assert.equal(id, variants[i].id);
      if (JSON.stringify(measured) !== JSON.stringify(expected)) mismatches.push({id, measured, expected});
    }
    if (mismatches.length) console.error(mode, mismatches.length, "Button mismatches", mismatches.slice(0, 6));
    await page.evaluate(() => Promise.all(document.getAnimations()
      .filter(a => Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a => a.finished.catch(() => {}))));
    const textMetrics = await page.locator("#examples").evaluate(root => {
      const read = selector => {
        const css = getComputedStyle(root.querySelector(selector));
        return [css.fontSize, css.lineHeight, css.fontWeight].map(parseFloat);
      };
      return ["h1", "h2", "h3", "h4", "#pixel-title", ".ant-alert-title",
        ".ant-alert-with-description .ant-alert-title", ".ant-alert-description"].map(read);
    });
    assert.deepEqual(textMetrics, [[28, 40, 700], [26, 36, 700], [20, 28, 700], [18, 28, 700], [28, 40, 400],
      [14, 22, 500], [16, 24, 500], [14, 22, 400]], mode + " heading and Alert typography");
    const corners = await page.locator("#examples .ant-alert").evaluateAll(alerts =>
      alerts.map(node => {
        const css = getComputedStyle(node);
        return [css.borderTopLeftRadius, css.borderTopRightRadius, css.borderBottomRightRadius, css.borderBottomLeftRadius];
      }));
    assert.ok(corners.length >= 5);
    assert.equal(await page.locator("#examples .ant-alert-banner").count(), 2);
    for (const values of corners) assert.deepEqual(values, Array(4).fill("8px"), mode + " Alert corners including banners");
    const examples = await page.locator("#examples").evaluate(root => {
      function read(selector, which = "height", index = 0) {
        const n = root.querySelectorAll(selector)[index];
        if (!n) return null;
        return which === "font" ? parseFloat(getComputedStyle(n).fontSize) : n.getBoundingClientRect()[which];
      }
      return {
        input: read(".ant-input-prefix [data-bencher-icon]"), inputLarge: read(".ant-input-prefix [data-bencher-icon]", "height", 1),
        pickerSmall: read(".ant-picker-suffix [data-bencher-icon]"), pickerLarge: read(".ant-picker-suffix [data-bencher-icon]", "height", 1),
        select: read(".ant-select [data-bencher-icon]"), menu: read(".ant-menu [data-bencher-icon]"), tag: read(".ant-tag [data-bencher-icon]"),
        alert: read(".ant-alert-icon"), alertDescription: read(".ant-alert-with-description .ant-alert-icon"), alertCustom: read(".ant-alert [data-bencher-icon]"),
        alertAction: read(".alert-with-action", "height"), modalClose: read(".ant-modal-close-x svg"),
        popconfirm: read(".ant-popconfirm-message-icon svg"), override: read("#override [data-bencher-icon]"),
        compact: read("#compact [data-bencher-icon]"), standalone: read("#standalone [data-bencher-icon]"), explicit: read("#explicit"),
        tabsSmall: read("#tabs-small .ant-tabs-tab"), tabsMiddle: read("#tabs-middle .ant-tabs-tab"), tabsLarge: read("#tabs-large .ant-tabs-tab"),
        tabFonts: ["small","middle","large"].map(s=>read("#tabs-"+s+" .ant-tabs-tab","font")),
        switch: read(".ant-switch"), checkbox: read(".ant-checkbox"), pagination: read(".ant-pagination-item"),
        card: read(".ant-card-head"), empty: read(".ant-empty-image"), heading: read("h1","font"), form: read(".ant-form-item-label label","font"),
        sidebar: read(".ant-layout-sider","width"), header: read(".ant-layout-header"), columns: read(".ant-layout-content .ant-col","width")/read(".ant-layout-content .ant-row","width"),
        tablePadding: parseFloat(getComputedStyle(root.querySelector("td")).paddingInlineStart),
        messageIcon: document.querySelector(".ant-message-notice-content .anticon svg, .ant-message .anticon svg")?.getBoundingClientRect().height,
      };
    });
    // Browser layout rounds fractional line boxes to CSS subpixels.
    const different = Object.entries(expected).filter(([key, value]) => {
      const result = examples[key];
      if (typeof value === "number" && typeof result === "number") return Math.abs(value - result) > 1 / 32;
      return JSON.stringify(result) !== JSON.stringify(value);
    }).map(([key, value]) => [key, examples[key], value]);
    assert.deepEqual(different, [], mode + " rendered metrics [field, browser, Figma]");
    assert.equal(mismatches.length, 0, mode + " Button geometry differs from Figma");
    const cycle = page.locator("#slot-cycle");
    const start = "lucide/outlined/plus";
    const end = "lucide/outlined/x";
    for (const glyphs of [[], [start], [end], [start, end], ["lucide/duotone/heart"], []]) {
      await page.waitForFunction(() => !document.querySelector("#slot-cycle [data-bencher-loading]"));
      const icons = cycle.locator("[data-bencher-glyph]");
      await icons.evaluateAll(items => Promise.all(items.map(async el => {
        const image = new Image();
        const mask = getComputedStyle(el).maskImage;
        image.src = mask.slice(5, -2);
        await image.decode();
      })));
      assert.deepEqual(await icons.evaluateAll(items => items.map(el => el.dataset.bencherGlyph)), glyphs);
      const positions = await cycle.evaluate(button => {
        const text = document.createTreeWalker(button, NodeFilter.SHOW_TEXT).nextNode();
        const range = document.createRange();
        range.selectNodeContents(text);
        const label = range.getBoundingClientRect();
        return [...button.querySelectorAll("[data-bencher-glyph]")].map(el => {
          const rect = el.getBoundingClientRect();
          const start = rect.right <= label.left;
          const gap = start ? label.left - rect.right : rect.left - label.right;
          return [rect.width, rect.height, start ? "start" : "end", Math.round(gap)];
        });
      });
      const gap = await cycle.evaluate(el => parseFloat(getComputedStyle(el).getPropertyValue("--ws-spacing-inline-icon-text")));
      assert.deepEqual(positions, glyphs.map(glyph => [expected.compact, expected.compact, glyph === start ? "start" : "end", gap]));
      // The modal fixture is intentionally open, so dispatch to this specific control.
      await cycle.evaluate(button => button.click());
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
    }
    // Compare actual centers, including the item hit area and the caption's line box.
    const segmented = page.locator("#segmented-icons");
    const slots = await segmented.locator("[data-bencher-icon]").evaluateAll(icons => icons.map(icon => {
      const box = icon.getBoundingClientRect();
      const item = icon.closest("label").getBoundingClientRect();
      const text = icon.parentElement.nextElementSibling;
      const center = rect => rect.top + rect.height / 2;
      return {
        id: icon.id,
        size: [box.width, box.height],
        offset: center(box) - center(item),
        textOffset: text && center(box) - center(text.getBoundingClientRect()),
        clipped: text && text.scrollWidth > text.clientWidth && getComputedStyle(text).textOverflow === "ellipsis",
      };
    }));
    assert.equal(slots.length, 8);
    for (const [i, slot] of slots.entries()) {
      assert.equal(slot.offset, 0, mode + " Segmented icon offset " + i);
      assert.equal(slot.textOffset, slot.id === "segment-only" ? null : 0);
      assert.deepEqual(slot.size, slot.id === "segment-long" ? [16, 16] : [20, 20]);
    }
    assert.ok(slots.find(slot => slot.id === "segment-long")?.clipped, "Block Segmented must still ellipsize long labels");
    const nativeIcons = page.locator("#native-icons");
    // Check what the installed AntD components really paint, including glyphs emitted by AntD itself.
    for (const [selector, target] of [
      ['.ant-input-clear-icon svg', 'solid/circle-x'],
      ['.ant-picker-suffix svg', 'outlined/calendar'],
      ['.ant-select svg[data-icon="down"]', 'outlined/chevron-down'],
      ['.ant-alert:not(.ant-alert-with-description) .ant-alert-icon svg', 'solid/circle-check'],
      ['.ant-alert-success.ant-alert-with-description .ant-alert-icon svg', 'duotone/circle-check'],
      ['.ant-alert-info.ant-alert-with-description .ant-alert-icon svg', 'duotone/info'],
      ['.ant-alert-warning.ant-alert-with-description .ant-alert-icon svg', 'duotone/circle-exclamation-point'],
      ['.ant-alert-error.ant-alert-with-description .ant-alert-icon svg', 'duotone/circle-x'],
    ]) {
      const paths = nativeIcons.locator(selector).first().locator("path");
      const masks = await paths.evaluateAll(items => items
        .map(el => getComputedStyle(el)).filter(style => style.visibility === "visible")
        .map(style => style.maskImage).filter(mask => mask !== "none"));
      const asset = readFileSync("assets/icons/lucide/" + target + ".svg").toString("base64");
      assert.ok(masks.some(mask => mask.includes(asset)), mode + " native " + selector + " → " + target);
    }
    const illustration = nativeIcons.locator('[data-bencher-empty-image="closed-job"]');
    const family = pages.get("empty").components.find(c => c.name === "Empty Image / Closed Job");
    for (const { id, values: { Size } } of family.variants) {
      await nativeIcons.locator("#art-size").selectOption(Size);
      const measured = await illustration.evaluate(async img => {
        if (!(img instanceof HTMLImageElement)) throw Error("Missing Empty illustration");
        await img.decode();
        const rect = img.getBoundingClientRect();
        const slot = img.parentElement;
        return [img.dataset.bencherEmptySize, rect.width, rect.height, slot.getBoundingClientRect().height,
          slot.nextElementSibling.getBoundingClientRect().top >= rect.bottom];
      });
      const height = nodeValue("empty", id);
      assert.deepEqual(measured, [Size, nodeValue("empty", id, "width"), height, height, true], mode + " " + Size);
    }
    await nativeIcons.locator(".ant-input-clear-icon").evaluate(el => el.click());
    await page.waitForFunction(() => document.querySelector("#native-icons input").value === "");
    await nativeIcons.locator(".ant-alert button").evaluate(el => el.click());
    await nativeIcons.locator(".ant-alert:not(.ant-alert-with-description)").waitFor({ state: "detached" });
    await nativeIcons.getByText("Restore").evaluate(el => el.click());
    await nativeIcons.locator(".ant-alert:not(.ant-alert-with-description)").waitFor({ state: "visible" });
    // Resize an installed consumer across the boundaries, including both AntD mobile breakpoints.
    for (const width of [480, 576, 767, 768, 991, 992, 1199, 1200, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      const actualGrid = await page.locator("#spacing-grid").evaluate(container => {
        const box = container.getBoundingClientRect();
        const [a, b] = [...container.querySelectorAll("[data-panel]")].map(el => el.getBoundingClientRect());
        const css = getComputedStyle(container);
        const gutter = parseFloat(css.getPropertyValue("--ws-grid-gutter"));
        const stacked = b.top >= a.bottom;
        return {
          columns: Number(css.getPropertyValue("--ws-grid-columns")),
          gutter, left: Math.round(a.left - box.left), right: Math.round(box.right - b.right),
          span: Math.round(24 * (a.width + gutter) / (box.width - 2 * (a.left - box.left) + gutter)),
          stacked, gap: Math.round(stacked ? b.top - a.bottom : b.left - a.right),
        };
      });
      const margin = width >= 992 ? 32 : 16;
      const gutter = width >= 992 ? 16 : width >= 768 ? 12 : 8;
      assert.deepEqual(actualGrid, {
        columns: width >= 1200 ? 24 : width >= 768 ? 12 : 6,
        gutter, left: margin, right: margin, span: width >= 992 ? 16 : width >= 768 ? 12 : 24,
        stacked: width < 768, gap: width < 768 ? 16 : gutter,
      }, mode + " grid at " + width);
    }
    // Mount the packed WorkSpace public entry separately from the legacy examples.
    const layout = JSON.parse(readFileSync("components/ant-layout.json")).components.find(c => c.name === "WS / Layout");
    const { layers: source, styles: sourceStyles } = JSON.parse(readFileSync("figma/nodes/ant-layout.json"));
    assert.equal(layout.variants.length, 16);
    await page.goto(pathToFileURL(join(dir, "index.html")).href + "?sizing#" + mode);
    await page.waitForSelector("#chevrons svg");
    const sizes = [32,24,20,16,16,16,14,12,12,12,12,12];
    const chevronBoxes = await page.locator("#chevrons svg").evaluateAll(nodes => nodes.map(n => {
      const { width, height } = n.getBoundingClientRect();
      const path = n.querySelector("path");
      return [width, height, getComputedStyle(path).strokeWidth, getComputedStyle(path).vectorEffect];
    }));
    assert.deepEqual(chevronBoxes, sizes.flatMap(s => Array.from({length:3}, () => [s,s,"2px","non-scaling-stroke"])));
    for (const width of [767,768]) {
      await page.setViewportSize({width,height:900});
      const images = await page.locator("img[data-bencher-loading]").evaluateAll(nodes =>
        Promise.all(nodes.map(async n => { await n.decode(); return [n.width,n.height]; })));
      assert.deepEqual(images, [width < 768 ? [201,150] : [268,200],[201,150],[134,100]]);
      const first = width < 768 ? "panel" : "page";
      await page.waitForSelector(`#content-empty > :first-child img[data-bencher-empty-size="${first}"]`);
      const actual = await page.locator("#content-empty > div").evaluateAll(nodes =>
        Promise.all(nodes.map(async node => {
          const image = node.querySelector("img");
          const slot = node.querySelector(".ant-empty-image");
          const description = node.querySelector(".ant-empty-description");
          if (!image) return [slot.offsetHeight, description.offsetHeight > 0];
          await image.decode();
          const box = image.getBoundingClientRect();
          const container = slot.getBoundingClientRect();
          return [box.width, box.height, description.getBoundingClientRect().top - box.bottom,
            Math.abs(box.left + box.right - container.left - container.right) <= 1];
        })));
      assert.deepEqual(actual, [
        width < 768 ? [201,150,8,true] : [268,200,8,true], [201,150,8,true],
        [134,100,8,true], [134,100,8,true], [0,true],
      ], mode + " content empty at " + width);
    }
    console.log(mode, "36 Chevron variants, responsive loading and content empty passed");
    await page.goto(pathToFileURL(join(dir, "index.html")).href + "?domains#" + mode);
    await checkDomains(page, mode);
    await page.goto(pathToFileURL(join(dir, "index.html")).href + "?workspace#" + mode);
    const toggle = page.locator(".bn-footer > button");
    await toggle.waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const width of [991,992,1152,1153,1184,1185,1199,1200]) {
      await page.setViewportSize({ width, height: 800 });
      const dims = await page.evaluate(() => {
        const s = getComputedStyle(document.querySelector(".bn-main"));
        const columns = document.querySelector(".bn-course-columns");
        const gap = columns.getBoundingClientRect().top - columns.previousElementSibling.getBoundingClientRect().bottom;
        return [gap, s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft,
          document.querySelector(".bn-content").getBoundingClientRect().width,
          getComputedStyle(document.querySelector(".bn-course-columns")).display];
      });
      const inset = width < 992 ? 16 : 48;
      assert.deepEqual(dims, [36, "24px", inset+"px", "32px", inset+"px", width-224-12-2-inset*2,
        width <= 1184 ? "flex" : "grid"], mode+" workspace "+width);
    }
    for (const { id, width, height, values } of layout.variants) {
      await page.setViewportSize({ width, height });
      const folded = values["侧栏"] === "收起";
      if ((await toggle.getAttribute("aria-expanded") === "true") === folded) await toggle.click();
      const spec = source.filter(n => n.parent === id && n.name !== "网格背景");
      assert.equal(spec.length, 3);
      const actual = await page.evaluate(() => {
        const rect = el => {
          const { x, y, width, height } = el.getBoundingClientRect();
          return [x, y, width, height];
        };
        const node = selector => document.querySelector(selector);
        const mark = node(".bn-wordmark");
        const logo = node(".bn-logo");
        const brand = node(".bn-brand");
        const localRect = el => {
          const [x, y, width, height] = rect(el), [left, top] = rect(brand);
          return [x - left, y - top, width, height];
        };
        const filters = [...node(".bencher-filter-row").children].map(e => rect(e)[2]);
        const cover = rect(node(".bencher-course-cover"));
        return {
          sidePadding: [getComputedStyle(node(".bn-main")).paddingLeft, getComputedStyle(node(".bn-main")).paddingRight],
          shell: [".bencher-navbar", ".bn-main", ".bencher-ws-doc"].map(s => rect(node(s))),
          brand: [localRect(logo), localRect(mark)],
          markVisible: mark.getClientRects().length > 0,
          markFits: mark.scrollWidth <= mark.clientWidth && mark.textContent === "Bencher AI",
          fontSize: parseFloat(getComputedStyle(mark).fontSize),
          details: node(".bn-account-details").getClientRects().length > 0,
          avatar: rect(node(".bn-identity > button")),
          menuIcon: rect(node(".bencher-nav-item > span")),
          toggle: rect(node(".bn-footer > button")),
          footerHeight: rect(node(".bn-footer"))[3],
          loaded: logo.complete && logo.naturalWidth > 0 && getComputedStyle(logo).visibility === "visible",
          sectionGap: getComputedStyle(brand).getPropertyValue("--ws-spacing-region-sections").trim(),
          lines: Math.round(rect(mark)[3] / parseFloat(getComputedStyle(mark).lineHeight)),
          weight: getComputedStyle(mark).fontWeight, synthesis: getComputedStyle(mark).fontSynthesis,
          stroke: parseFloat(getComputedStyle(mark).webkitTextStrokeWidth),
          mark: getComputedStyle(mark).fontFamily, filters, cover,
          header: getComputedStyle(node("th")).backgroundColor,
          radius: getComputedStyle(node(".ant-select")).borderTopLeftRadius,
        };
      });
      assert.deepEqual(actual.shell, spec.map(n => [n.transform[0][2], n.transform[1][2], n.width, n.height]), id);
      const padding = width < 992 ? "16px" : "48px";
      const main = sourceStyles[spec[1].style];
      assert.deepEqual([main.paddingLeft + "px", main.paddingRight + "px"], [padding, padding], "Figma main padding " + id);
      assert.deepEqual(actual.sidePadding, [padding, padding], mode + " main padding " + id);
      const brand = source.find(n => n.parent === spec[0].id && n.name === "品牌区");
      const children = source.filter(n => n.parent === brand.id);
      assert.deepEqual(children.map(c => c.type), ["INSTANCE", "TEXT"], id);
      assert.ok(actual.loaded, id);
      assert.equal(actual.sectionGap, "48px");
      for (const [index, child] of children.entries()) {
        if (!child.visible) continue;
        const expected = [child.transform[0][2], child.transform[1][2], child.width, child.height];
        const box = actual.brand[index];
        assert.ok(box.every((v, k) => Math.abs(v - expected[k]) < 1),
          id + " brand " + index + " " + JSON.stringify({ box, expected }));
        assert.ok(box[0] >= 0 && box[0] + box[2] <= brand.width + 0.5, id);
      }
      const rail = actual.shell[0][2];
      assert.equal(actual.markVisible, !folded, id);
      assert.equal(actual.details, rail === 224, id);
      assert.deepEqual(actual.avatar.slice(2), [24, 24], id);
      if (!folded) {
        assert.ok(actual.brand[0][0] + actual.brand[0][2] < actual.brand[1][0], id);
        assert.ok(actual.markFits, id);
        assert.equal(actual.fontSize, rail === 140 ? 20 : 28, id);
        assert.ok(Math.abs(actual.stroke - sourceStyles[children[1].style].strokeWeight) < 0.001, id);
        assert.match(actual.mark, /Share Tech Mono/);
      }
      assert.equal(actual.weight, "700", id);
      assert.equal(actual.synthesis, "none", id);
      assert.equal(actual.lines, folded ? 0 : 1, id);
      if (rail !== 224) {
        const center = box => box[0] + box[2] / 2;
        assert.equal(center(actual.avatar), center(actual.menuIcon), id);
        assert.equal(center(actual.avatar), center(actual.toggle), id);
        assert.equal(center(actual.avatar), folded ? rail / 2 : 30, id);
        assert.equal(actual.footerHeight, height <= 480 ? 63 : 69, id);
      }
      assert.equal(actual.filters.length, 4);
      assert.ok(Math.max(...actual.filters) - Math.min(...actual.filters) < 0.1);
      assert.ok(Math.abs(actual.cover[2] * 9 / 16 - actual.cover[3]) < 0.1);
      assert.equal(actual.header, mode === "light" ? "rgb(233, 237, 243)" : "rgb(13, 13, 13)");
      assert.equal(actual.radius, "8px");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    const chapter = page.locator(".bn-chapters");
    assert.equal(await chapter.isVisible(), false);
    await page.locator(".bn-narrow-toggle").press("Enter");
    assert.equal(await chapter.isVisible(), true);
    await page.locator(".bencher-nav-item").last().press("Enter");
    assert.equal(await page.locator(".bencher-nav-item").last().getAttribute("aria-current"), "page");
    console.log(mode, layout.variants.length, "WS layout variants, wordmark, cover, filters, Table and keyboard passed");
    assert.deepEqual(errors, []);
    console.log(mode, "9 grid viewports,", effects.length, "effects,", actual.length, "Button variants,", slots.length, "Segmented icons and", Object.keys(expected).length, "component measurements passed");
    await page.close();
  }
} finally {
  await browser?.close();
  rmSync(dir, { recursive: true, force: true });
}
