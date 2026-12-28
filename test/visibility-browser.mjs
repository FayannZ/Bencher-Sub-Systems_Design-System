import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

// Exercise every supported upstream DOM shape, including groups and two-tone paths.
function nativeIcons() {
  const require = createRequire(import.meta.url);
  const dir = dirname(require.resolve("@ant-design/icons-svg/lib/asn/PlusOutlined"));
  const aliases = JSON.parse(readFileSync(new URL("../assets/icons/aliases.json", import.meta.url)));
  const defs = new Map();
  for (const file of readdirSync(dir).filter(f => f.endsWith(".js"))) {
    const def = require(join(dir, file)).default;
    defs.set((def.theme === "twotone" ? "two-tone" : def.theme) + "/" + def.name, def);
  }
  return Object.keys(aliases).map(key => {
    const [format, name] = key.split("/");
    const native = { frame: "moon", "alipay-circle-1": "alipay-circle" }[name] ?? name;
    const { icon } = defs.get(format + "/" + native);
    return [key, native, typeof icon === "function" ? icon("black", "silver") : icon];
  });
}

export async function checkVisibility(browser, url) {
  const icons = nativeIcons();
  for (const mode of ["light", "dark"]) {
    const page = await browser.newPage();
    await page.goto(url + "?visibility#" + mode);
    await page.locator("#responsive .review").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const failures = await page.evaluate(items => {
      function draw({ tag, attrs, children }) {
        const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
        for (const [name, value] of Object.entries(attrs ?? {})) el.setAttribute(name, value);
        for (const child of children ?? []) el.append(draw(child));
        return el;
      }
      const group = document.createElement("div");
      const nodes = items.map(([file, name, svg]) => {
        const el = draw(svg);
        el.dataset.icon = name;
        el.style.width = el.style.height = "16px";
        group.append(el);
        return [file, el];
      });
      document.body.append(group);
      const errors = [];
      for (const visibility of ["visible", "hidden", "visible"]) {
        group.style.visibility = visibility;
        for (const [file, el] of nodes) {
          const paths = [...el.querySelectorAll("path")].map(p => getComputedStyle(p));
          const shown = paths.filter(s => s.visibility === "visible");
          if (visibility === "hidden" ? shown.length : !shown.length || shown.some(s => s.maskImage === "none"))
            errors.push([file, visibility, shown.length]);
        }
      }
      group.remove();
      return errors;
    }, icons);
    assert.deepEqual(failures, []);
    const more = page.locator('#responsive button[aria-haspopup="listbox"]');
    const glyph = more.locator('svg[data-icon="ellipsis"] path').first();
    const width = async (px, expected) => {
      await page.locator("#responsive").evaluate((n, w) => n.style.width = w + "px", px);
      await page.waitForFunction(([el, value]) => getComputedStyle(el).visibility === value,
        [await more.elementHandle(), expected]);
      assert.equal(await glyph.evaluate(p => getComputedStyle(p).visibility), expected);
    };
    await width(560, "hidden");
    await width(185, "visible");
    await more.press("Enter");
    await page.locator('[role="option"]').first().waitFor({ timeout: 3000 });
    await more.press("ArrowDown");
    await more.press("Enter");
    await page.waitForFunction(() => !document.querySelector('#responsive [aria-selected=true]').textContent.includes("待审阅"));
    await width(560, "hidden");
    await page.locator('#responsive [role="tab"]').first().click();
    await width(185, "visible");
    await more.hover();
    await page.locator('[role="option"]:visible').last().click();
    await page.waitForFunction(() => document.querySelector('#responsive [aria-selected=true]').textContent.includes("已关闭"));
    await width(560, "hidden");
    assert.equal(await page.locator("#standalone").evaluate(b => getComputedStyle(b).boxShadow), "none");
    console.log(mode, icons.length, "native icon ancestry checks, responsive Tabs and standalone primary passed");
    await page.close();
  }
}
