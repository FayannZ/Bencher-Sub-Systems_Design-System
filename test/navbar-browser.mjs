import assert from "node:assert/strict";

export async function checkNavigation(browser, url) {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(5000);
  const toggle = page.locator(".bn-footer > button");
  const visit = async hash => {
    await page.goto(url + "?navbar#" + hash);
    await page.waitForFunction(value => document.querySelector("output")?.textContent === "#" + value, hash);
  };
  async function check(expanded, label) {
    const {width} = page.viewportSize();
    const rail = expanded ? (width > 930 ? 224 : 140) : (width > 540 ? 60 : 52);
    const actual = await page.evaluate(() => {
      const el = s => document.querySelector(s);
      const rect = s => el(s).getBoundingClientRect();
      const toggle = el(".bn-footer > button"), item = el('[aria-current="page"]');
      return [rect(".bencher-navbar").width, rect(".bn-main").x, rect(".bn-main").width,
        toggle.getAttribute("aria-expanded"), toggle.title, toggle.getAttribute("aria-label"),
        toggle.offsetWidth, toggle.offsetHeight, item.title, item.getAttribute("aria-label"),
        rect(".bencher-nav-item > span").width, rect(".bencher-nav-item > span").height];
    });
    const title = expanded ? "收起侧栏" : "展开侧栏";
    assert.deepEqual(actual, [rail, rail, width - rail - (width > 540 ? 12 : 8), String(expanded),
      title, title, 24, 24, label, label, 20, 20], page.url());
    if (!expanded) {
      const controls = await page.locator(".bn-footer button").evaluateAll(list =>
        list.map(n => {const r = n.getBoundingClientRect(); return [r.x + r.width/2, r.y];}));
      assert.deepEqual(controls.map(c => c[0]), [rail/2, rail/2]);
      assert.ok(controls[0][1] < controls[1][1]);
    }
  }
  try {
    // Without WorkspaceLayout the collapsed prop alone must switch the branding.
    await page.goto(url + "?standalone-navbar");
    await toggle.waitFor();
    for (const width of [224, 140]) {
      await page.setViewportSize({ width, height: 420 });
      for (const expanded of [false, true]) {
        const brand = page.getByRole("img", { name: "Bencher AI" });
        const logo = await brand.locator(".bn-logo").boundingBox();
        const mark = await brand.locator(".bn-wordmark").boundingBox();
        const rail = (await page.locator(".bencher-navbar").boundingBox()).width;
        assert.equal(rail, expanded ? width : 60);
        assert.equal(logo.width, expanded ? (width === 224 ? 28 : 24) : 32);
        if (expanded) assert.equal(mark.height, 28);
        else {
          assert.equal(mark, null);
          assert.equal(logo.x + logo.width / 2, rail / 2);
        }
        await toggle.click();
      }
    }
    await page.setViewportSize({ width: 52, height: 420 });
    assert.equal((await page.locator(".bencher-navbar").boundingBox()).width, 52);
    assert.equal(await page.locator(".bn-wordmark").boundingBox(), null);
    await page.setViewportSize({ width: 1280, height: 720 });

    // Record the first mounted frame of a direct link, before an effect could correct it.
    await page.addInitScript(() => {
      const observer = new MutationObserver(() => {
        const shell = document.querySelector(".bn-shell");
        if (shell) {
          document.documentElement.dataset.initialFolded = shell.dataset.folded;
          observer.disconnect();
        }
      });
      observer.observe(document, { childList: true, subtree: true });
    });
    await visit("tasks/edit-1"); await check(false, "我的题目");
    assert.equal(await page.locator("html").getAttribute("data-initial-folded"), "true");
    await toggle.click(); await check(true, "我的题目");
    await visit("claim"); await check(true, "领题中心");
    await visit("tasks/edit-1"); await check(false, "我的题目");
    await toggle.press("Enter"); await check(true, "我的题目");
    await page.goBack(); await page.waitForFunction(() => document.querySelector("output").textContent === "#claim");
    await check(true, "领题中心");
    await page.goForward(); await page.waitForFunction(() => document.querySelector("output").textContent === "#tasks/edit-1");
    await check(false, "我的题目");
    await visit("tasks"); await check(true, "我的题目");
    await visit("tasks/edit-1"); await check(false, "我的题目");
    await visit("tasks"); await toggle.click(); await check(false, "我的题目");
    await visit("claim"); await check(false, "领题中心");
    await visit("tasks/edit-1"); await toggle.click();
    await visit("tasks"); await check(false, "我的题目"); await toggle.click();
    for (const role of ["review", "verify"]) {
      await visit(role); await visit(role+"?drawer"); await check(true, "题目列表");
      await visit(role+"/1"); await check(false, "题目列表"); await toggle.click();
      const input = page.getByLabel("批注");
      await input.fill("保留草稿");
      await visit(role+"/1?tab=comment&lang=en"); await check(true, "题目列表");
      for (const width of [931,930,541,540]) {
        await page.setViewportSize({width,height:700}); await check(true, "题目列表");
        await toggle.press("Space"); await check(false, "题目列表");
        await toggle.press("Enter"); await check(true, "题目列表");
        assert.ok(await toggle.evaluate(n => n === document.activeElement));
        assert.equal(await input.inputValue(), "保留草稿");
      }
      await visit(role+"/2"); await check(false, "题目列表");
      await visit(role+"/1"); await check(false, "题目列表");
      await toggle.click(); await page.reload(); await toggle.waitFor(); await check(false, "题目列表");
      assert.equal(await page.locator("html").getAttribute("data-initial-folded"), "true");
      await toggle.click(); await visit(role); await check(true, "题目列表");
    }
    await page.goto(url + "?navbar#select"); await page.getByText("选择工作台").waitFor(); assert.equal(await toggle.count(),0);
    for (const [menu, title] of [["home","专家工作台"],["upload","上传题目"],["mine","我的题目"]]) {
      await visit(menu); await check(true, title);
    }
    await visit("mine/detail-7"); await check(false,"我的题目"); await toggle.click();
    await visit("mine/rework-7"); await check(false,"我的题目"); await toggle.click();
    await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pageshow", {persisted:true})));
    await page.waitForSelector('.bn-footer > button[aria-expanded="false"]');
    await visit("mine"); await check(true,"我的题目");
    assert.deepEqual(errors, []);
    console.log("Navbar controlled navigation, keyboard, breakpoint and history checks passed");
  } finally { await page.close(); }
}
