import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  Navbar, NavbarItem, WorkspaceLayout, WorkspaceSidebar, WorkspaceGrid,
  WorkspaceCourse, WorkspaceCourseCover, WorkspaceCourseOutline, WorkspaceDocumentButton, FilterRow, workspaceMetrics,
} from "@bencher/design-system";
import { bencherTheme, bencherDarkTheme } from "@bencher/design-system/theme";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");

test("WorkSpace public slots and navigation render in the server response", () => {
  assert.equal(WorkspaceSidebar, Navbar);
  const items = [{ key: "learn", label: "课程" }, { key: "work", label: "工作台", disabled: true }];
  const html = render(h(WorkspaceLayout, {
    navigation: { items, defaultSelectedKey: "learn" },
    defaultCollapsed: true, documentButton: h(WorkspaceDocumentButton),
  }, h(WorkspaceCourse, { outline: "目录", references: "资料" }, "内容")));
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
