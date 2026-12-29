import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { GuideContent, GuideLauncher, WorkspaceDocumentButton, GuideIcon } from "@bencher/design-system";

const read = (file) => JSON.parse(readFileSync(new URL("../" + file, import.meta.url), "utf8"));
const page = read("figma/nodes/ant-button.json");

test("Guide interaction moves the artwork and keeps its hit area fixed", () => {
  const positions = { Default: 0, Hover: -2, Pressed: 2, Focus: 0 };
  const family = page.layers.find((n) => n.name === "WS / 专家必读 / 悬浮按钮" && n.type === "COMPONENT_SET");
  const variants = page.layers.filter((n) => n.parent === family.id);
  assert.equal(variants.length, Object.keys(positions).length);
  for (const n of variants) {
    const art = page.layers.find((t) => t.parent === n.id && t.name === "双向路标");
    assert.deepEqual([n.width, n.height, art.width, art.height], [72, 72, 72, 72]);
    assert.equal(art.transform[1][2], positions[n.name.replace("State=", "")]);
  }
  const layout = read("figma/nodes/ant-layout.json");
  const entries = layout.layers.filter((n) => ["文档入口", "WS / 文档入口"].includes(n.name));
  assert.equal(entries.length, 36);
  for (const n of entries) {
    const sign = layout.layers.find((t) => t.parent === n.id && t.source?.id === variants[0].id);
    assert.ok(sign, n.id);
    const art = layout.layers.find((t) => t.parent === sign.id && t.source?.id === "855:3640");
    assert.deepEqual([n.width, n.height, art.width, art.height], [72, 72, 54, 54], n.id);
  }
  for (const entry of [GuideLauncher, WorkspaceDocumentButton]) {
    const html = render(h(entry));
    assert.match(html, /aria-label="专家必读"/);
    assert.match(html, /aria-haspopup="dialog"/);
  }
  const effects = read("tokens/guide.json").styles[0];
  const art = page.layers.find((n) => n.id === "855:3641");
  assert.deepEqual(page.styles[art.style].effects, effects.effects);
});

test("Guide lists only available documents and keeps the design QR out of production", () => {
  const doc = { icon: "usage", title: "用户指南", description: "如何使用工作台", href: "/guide" };
  const feedback = { groupName: "运营" };
  const html = render(
    h(GuideContent, { documents: [doc, { ...doc, href: " " }, { ...doc, href: "javascript:void(0)" }], feedback }),
  );
  assert.match(html, /1 份文档/);
  assert.match(html, /target="_blank" rel="noopener noreferrer"/);
  assert.match(html, /运营尚未发布反馈群二维码/);
  assert.doesNotMatch(html, /<img|javascript:/);
  const empty = render(h(GuideContent, { documents: [], feedback: { ...feedback, qrSrc: "/project.png" } }));
  assert.match(empty, /暂无可用文档/);
  assert.match(empty, /src="\/project.png"/);
  for (const name of ["usage", "quality", "review", "policy", "growth"]) {
    const icon = render(h(GuideIcon, { name }));
    assert.equal(icon.match(/<path /g)?.length, 2);
  }
});
