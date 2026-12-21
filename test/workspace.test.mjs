import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  useWorkspaceNavbar, Navbar, NavbarItem, WorkspaceLayout, WorkspaceSidebar, WorkspaceGrid,
  WorkspaceCourse, WorkspaceCourseCover, WorkspaceCourseOutline, WorkspaceDocumentButton, FilterRow, workspaceMetrics,
} from "@bencher/design-system";
import { bencherTheme, bencherDarkTheme } from "@bencher/design-system/theme";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");

test("WorkSpace public slots and navigation render in the server response", () => {
  assert.equal(WorkspaceSidebar, Navbar);
  const custom = render(h(Navbar, { items: [], brand: "Custom" }));
  assert.match(custom, /Custom/);
  assert.doesNotMatch(custom, /bn-logo|bn-wordmark/);
  const items = [{ key: "learn", label: "课程" }, { key: "work", label: "工作台", disabled: true }];
  const html = render(h(WorkspaceLayout, {
    navigation: { items, defaultSelectedKey: "learn" },
    defaultCollapsed: true, documentButton: h(WorkspaceDocumentButton),
  }, h(WorkspaceCourse, { outline: "目录", references: "资料" }, "内容")));
  assert.match(html, /<img [^>]*class="bn-logo"[^>]*alt=""[^>]*><span class="bn-wordmark">/);
  for (const text of ['aria-current="page"', 'aria-expanded="false"', 'aria-label="文档入口"',
    'data-folded="true"', "Bencher AI", "目录", "资料", "内容", "disabled", "bencher-ws-grid"]) {
    assert.ok(html.replace(/\s+/g, " ").includes(text), text);
  }
  assert.ok(!render(h(WorkspaceLayout, { navigation: { items }, grid: false })).includes("bencher-ws-grid"));
  const cover = render(h(WorkspaceCourseCover, { heading: "认识任务", points: ["说明"], caption: "字幕" }));
  assert.match(cover, /认识任务.*<li>说明<\/li>.*字幕/);
  assert.match(render(h(WorkspaceCourseOutline, { expanded: false })), /data-expanded="false"/);
  assert.match(render(h(WorkspaceGrid)), /aria-hidden="true"/);
  assert.match(render(h(NavbarItem, { label: "Work", icon: "Custom" })), /Custom/);
  assert.deepEqual(workspaceMetrics.rail, { expanded: 224, compact: 140, folded: 60, mobile: 52 });
});

test("Layout and Menu use a single-line wordmark when expanded and a centered mark when folded", () => {
  const sizes = new Map([[200, 28], [132, 24], [52, 32], [44, 32]]);
  for (const page of ["ant-layout", "ant-menu"]) {
    const { layers, styles } = JSON.parse(read("figma/nodes/" + page + ".json"));
    const children = new Map();
    for (const layer of layers) {
      if (!children.has(layer.parent)) children.set(layer.parent, []);
      children.get(layer.parent).push(layer);
    }
    const found = new Set();
    for (const area of layers.filter(n => n.name === "品牌区")) {
      const pair = children.get(area.id);
      assert.equal(pair.length, 2, area.id);
      const [icon, text] = pair;
      assert.equal(icon.source?.id, "2:74508", area.id);
      assert.ok(icon.visible && icon.width === icon.height, area.id);
      const expanded = area.width >= 132;
      assert.equal(text.visible, expanded, area.id);
      // Resizing Figma vector instances can leave a float32 rounding error.
      assert.ok(Math.abs(icon.width - sizes.get(area.width)) < 0.0001, area.id);
      const run = styles[text.runs[0].style];
      const stroke = styles[text.style];
      assert.equal(run.fontName.family, "Share Tech Mono", text.id);
      assert.equal(run.boundVariables.fontFamily.id, "VariableID:466:2449", text.id);
      assert.equal(stroke.strokeAlign, "CENTER", text.id);
      assert.deepEqual(stroke.strokes, stroke.fills, text.id);
      assert.ok(Math.abs(stroke.strokeWeight - run.fontSize * 0.04) < 0.00001, text.id);
      const x = n => n.transform[0][2];
      const center = n => n.transform[1][2] + n.height / 2;
      if (expanded) {
        assert.equal(text.text, "Bencher AI", area.id);
        assert.equal(text.height, 28, area.id);
        assert.equal(run.fontSize, area.width === 132 ? 20 : 28, area.id);
        assert.ok(x(icon) >= 0 && x(icon) + icon.width < x(text), area.id);
        assert.ok(x(text) + text.width <= area.width && center(icon) === center(text), area.id);
      } else {
        assert.ok(Math.abs(x(icon) + icon.width / 2 - area.width / 2) < 0.0001, area.id);
        assert.ok(Math.abs(center(icon) - area.height / 2) < 0.0001, area.id);
      }
      if (area.width === 132) {
        const footer = children.get(area.parent).find(n => n.name === "账号 · 底部固定");
        const [identity, toggle] = children.get(footer.id);
        const [avatar, details] = children.get(identity.id);
        assert.equal(run.boundVariables.fontSize.id, "VariableID:369:771", area.id);
        assert.equal(run.boundVariables.lineHeight.id, "VariableID:369:772", area.id);
        assert.equal(styles[footer.style].boundVariables.paddingLeft.id, "VariableID:162:770", area.id);
        assert.equal(identity.height, 32, area.id);
        assert.equal(x(footer) + x(identity) + x(avatar) + avatar.width / 2, 30, area.id);
        assert.equal(x(identity) + x(avatar), x(toggle), area.id);
        assert.equal(details.visible, false, area.id);
      }
      found.add(area.width);
    }
    assert.deepEqual(found, new Set(sizes.keys()), page);
  }
});

test("FilterRow counts visible controls, including fragments, with a threshold of four", () => {
  const row = extra => render(h(FilterRow, null, h("input"), h(Fragment, null,
    h("select"), h("button"), extra)));
  assert.match(row(h("input")), /data-equal="true"/);
  for (const item of [null, false, h("input", { hidden: true }), h("input", { style: { display: "none" } })]) {
    assert.match(row(item), /data-equal="false"/);
  }
});

test("each Table Web alias resolves through the same public variable as the AntD theme", () => {
  const css = read("styles/tokens.css").split('[data-bencher-theme="dark"]');
  const {variables} = JSON.parse(read("tokens/table.json"));
  for (const [i, theme] of [bencherTheme, bencherDarkTheme].entries()) {
    const props = new Map([...css[i].matchAll(/(--[\w-]+): ([^;]+);/g)].map(m => m.slice(1)));
    for (const variable of variables) {
      const name = variable.codeSyntax.WEB.slice(4, -1);
      const key = variable.name.split("/")[1];
      const alias = props.get(name);
      assert.match(alias, /^var\(--ws-table-/);
      assert.equal(props.get(alias.slice(4, -1)), theme.components.Table[key]);
    }
  }
});

test("the host decides the first frame without changing the uncontrolled default", () => {
  const items = [{key:"tasks",label:"我的题目"}];
  function Host({ page }) {
    const {selectedKey, ...control} = useWorkspaceNavbar(page);
    return h(WorkspaceLayout, {...control, navigation: {items, selectedKey}});
  }
  assert.match(render(h(WorkspaceLayout, {navigation:{items}})), /data-folded="false"/);
  for (const level of ["primary", "secondary"]) {
    const html = render(h(Host, {page:{level, menuKey:"tasks", pageId:"ws:edit:7"}}));
    assert.ok(html.includes('data-folded="' + (level === "secondary") + '"'));
    assert.ok(html.includes('aria-expanded="' + (level === "primary") + '"'));
    assert.match(html, /aria-current="page"/);
  }
});
