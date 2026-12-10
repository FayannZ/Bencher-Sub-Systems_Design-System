# Bencher-Sub-Systems_Design-System

Bencher 子系统设计规范。此版本由 Figma MCP 从 2026-12-10 的设计文件导出。[打开 Figma 原稿](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System)

## 在项目中使用

- WorkSpace 使用 React 组件、Ant Design 6 主题和公共 CSS 的方式见下节。
- 引入 [bencher.css](styles/bencher.css) 即可使用 19 个品牌 CSS 变量和 10 个字阶类。色值别名使用 `var()`，时长使用毫秒，尺寸使用像素。
- 从 [图标索引](assets/icons/index.json) 按名称、类别和风格查找 825 个原始 SVG。品牌标志和 Hero 单元格的两个状态位于 [品牌资源](assets/brand/)。
- 查阅 [Ant v6 规范表](tokens/ant-v6/) 中的 Seed、Map、Alias、Components、Colors、Responsive 和 Text Styles。JSON 保留原表中的明暗值、响应式列和别名，颜色透明度独立记录。

```css
@import "./styles/bencher.css";

.primary-action {
  background-color: var(--bencher-action-primary);
}
```

字阶类使用 Figma 指定的 Geist、Geist Mono、SF Pro、Noto Sans SC 和 Share Tech Mono。使用方加载字体后即可获得对应字形。[文字样式定义](typography/styles.json) · [双语字阶样张](typography/specimens.json)

## WorkSpace 接入

在已有 React、React DOM 和 Ant Design 6 的前端安装 Git 依赖。私有仓库使用团队现有的 GitHub 凭据。锁文件会记录此次安装的具体提交。

```sh
npm install 'git+https://github.com/FayannZ/Bencher-Sub-Systems_Design-System.git#main'
```

组件从 `@bencher/design-system` 导入，主题从 `@bencher/design-system/theme` 导入。在应用入口引入一次 `@bencher/design-system/styles.css`，即可同时使用品牌样式与公共变量。

```tsx
import { ConfigProvider } from "antd";
import { Button, DataTable, PageLayout, type DataTableColumns } from "@bencher/design-system";
import { bencherTheme } from "@bencher/design-system/theme";
import "@bencher/design-system/styles.css";

type Task = { id: string; name: string };
const columns: DataTableColumns<Task> = [{ title: "任务", dataIndex: "name" }];

export function Tasks({ rows, onCreate }: { rows: Task[]; onCreate: () => void }) {
  return (
    <ConfigProvider theme={bencherTheme}>
      <PageLayout header="任务管理">
        <Button type="primary" onClick={onCreate}>新建任务</Button>
        <DataTable<Task> rowKey="id" columns={columns} dataSource={rows} />
      </PageLayout>
    </ConfigProvider>
  );
}
```

`Button` 和 `DataTable` 直接复用同一份 AntD Button 和 Table，保留尺寸、状态、ref、表格行类型以及排序、分页和选择事件。`PageLayout` 用 AntD Layout 组合可选的 `header`、`sidebar`、`footer` 和主内容，默认使用浅色布局变体。通过 `headerProps` 和 `siderProps` 可配置页头和侧栏。在已有页面外壳中可单独导入按钮和表格。

从同一入口导入 `Row` 和 `Col` 即可使用 24 个逻辑栏。按设计稿配置主区与辅区时，可以给 `Row` 传入 `gutter="var(--ws-grid-gutter)"`，两个 `Col` 分别使用 `xs={24} md={12} lg={16}` 和 `xs={24} md={12} lg={8}`。页面容器可使用 `padding-inline: var(--ws-grid-page-margin)`。视觉栏数、栏间距和页边距随视口在 768、992 和 1200 px 切换。Figma 的 480、768、1024 和 1440 px 是四张示例画板的宽度。[Grid 预设和断点](tokens/grid.json)

| 公共 CSS 变量示例 | 用途 |
| --- | --- |
| `--ws-color-primary`、`--ws-color-bg-container` | 工作台操作和容器的语义色 |
| `--ws-font-family`、`--ws-font-size`、`--ws-line-height` | 正文字体、字号和行高 |
| `--ws-font-size-h1`、`--ws-line-height-h1`（H2 同理） | 与 AntD 标题对齐，H1 为 32/40 px，H2 为 28/36 px |
| `--ws-grid-columns`、`--ws-grid-gutter`、`--ws-grid-page-margin`、`--ws-grid-stretch-margin` | 当前视口的视觉栏数、栏间距、页面及内层边距 |
| `--ws-space-4`、`--ws-radius` | 通用间距和圆角 |
| `--ws-control-height-sm`、`--ws-control-height` | 小号和常规控件高度 |
| `--ws-shadow-elevated`、`--ws-shadow-button-primary` | 浮层和主按钮阴影 |

默认使用亮色。暗色时向 `ConfigProvider` 传入同一主题入口导出的 `bencherDarkTheme`，同时在 `<html>` 设置 `data-bencher-theme="dark"`，使自定义 CSS 和弹层使用一致的模式。品牌 Hero 使用独立的 `--bencher-*` 变量。[全部公共变量](styles/tokens.css)

### 已有页面迁移

把 WorkSpace 外层 `ConfigProvider` 接到 DS 主题后，直接从 `antd` 导入的已有组件也会继承该配置。管理布局的内层 `ConfigProvider` 及页面 CSS 仍可覆盖它。例如，要让管理页小按钮跟随 DS 的高度，需一并检查外层和内层的 `token.controlHeightSM`、`components.Button.controlHeightSM` 以及显式的 CSS 高度。

### 同步设计改动

公共 CSS 和主题在构建时读取同一份 Figma 快照。常规控件高度取自 [Seed](tokens/ant-v6/seed.json) 的 `controlHeight`，小号和大号取自 [Map](tokens/ant-v6/map.json) 的 `controlHeightSM/LG`；按钮、表格和布局的专属参数来自 [Components](tokens/ant-v6/components.json)。浮层阴影取自 [Modal 默认图层](components/ant-modal.json) 的叠加阴影。

同步快照后运行 `npm ci` 和 `npm test`，将有差异的 `styles/tokens.css` 与 `dist/` 一起提交。Git 包自带 ESM 和类型声明。只在业务 CSS 中覆写变量会影响引用该变量的元素；需要同时调整现有 AntD 组件时，更新源 token 并重新构建，或在消费端显式覆盖主题。

## 设计资源索引

共 27 页，含 122 个组件集和 18 个独立组件，合计 2,741 个变体或独立组件。画板保留 Figma 原生导出的外观，含位图的组件总览使用 PNG。组件 JSON 提供节点 ID、组件键、属性、尺寸、默认图层树和原型交互。每个变体的 `style` 指向同一文件 `styles` 数组中的布局、填充、描边和变量绑定。页面和组件可通过节点 ID 回到原稿。[页面清单](figma/pages.json) · [Figma 图层目录](figma/layers/) · [原始品牌变量与模式](tokens/brand.json)

| Figma 页面 | 离线画板 | 组件定义 |
| --- | --- | --- |
| [01 · Bencher Design](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=0-1) | [SVG](boards/bencher-design.svg) | — |
| [02 · 品牌组件 Brand components](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-2) | [SVG](boards/brand-components.svg) | [2 组](components/brand-components.json) |
| [03 · 字阶 Typography](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-3) | [SVG](boards/typography.svg) | — |
| [Ant v6 · Components overview](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-4) | [PNG](boards/ant-components-overview.png) | [1 组](components/ant-components-overview.json) |
| [Ant v6 · Variables & tokens](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-5) | [SVG](boards/ant-variables-tokens.svg) | — |
| [Ant v6 · Layout](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-6) | [SVG](boards/ant-layout.svg) | [7 组](components/ant-layout.json) |
| [Ant v6 · Grid](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=33-2117) | [SVG](boards/ant-grid.svg) | [8 个栅格样式](tokens/grid.json) |
| [Ant v6 · Button](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-7) | [SVG](boards/ant-button.svg) | [3 组](components/ant-button.json) |
| [Ant v6 · Input](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-8) | [SVG](boards/ant-input.svg) | [14 组](components/ant-input.json) |
| [Ant v6 · Table](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-9) | [SVG](boards/ant-table.svg) | [15 组](components/ant-table.json) |
| [Ant v6 · Typography](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-10) | [SVG](boards/ant-typography.svg) | [6 组](components/ant-typography.json) |
| [Ant v6 · Menu](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-11) | [SVG](boards/ant-menu.svg) | [20 组](components/ant-menu.json) |
| [Ant v6 · Form](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-12) | [SVG](boards/ant-form.svg) | [7 组](components/ant-form.json) |
| [Ant v6 · Colors](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75718) | [SVG](boards/ant-colors.svg) | — |
| [Ant v6 · Tabs](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75719) | [SVG](boards/ant-tabs.svg) | [4 组](components/ant-tabs.json) |
| [Ant v6 · Select](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75720) | [SVG](boards/ant-select.svg) | [10 组](components/ant-select.json) |
| [Ant v6 · Card](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75721) | [SVG](boards/ant-card.svg) | [11 组](components/ant-card.json) |
| [Ant v6 · Tag](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75722) | [SVG](boards/ant-tag.svg) | [2 组](components/ant-tag.json) |
| [Ant v6 · Modal](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75723) | [SVG](boards/ant-modal.svg) | [7 组](components/ant-modal.json) |
| [Ant v6 · Alert](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75724) | [SVG](boards/ant-alert.svg) | [5 组](components/ant-alert.json) |
| [Ant v6 · Icon](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75725) | [SVG](boards/ant-icon.svg) | [1 组](components/ant-icon.json) |
| [Ant v6 · Pagination](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75726) | [SVG](boards/ant-pagination.svg) | [4 组](components/ant-pagination.json) |
| [Ant v6 · Checkbox](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75727) | [SVG](boards/ant-checkbox.svg) | [2 组](components/ant-checkbox.json) |
| [Ant v6 · DatePicker](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75728) | [SVG](boards/ant-datepicker.svg) | [10 组](components/ant-datepicker.json) |
| [Ant v6 · Switch](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75729) | [SVG](boards/ant-switch.svg) | [6 组](components/ant-switch.json) |
| [Ant v6 · Message](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75730) | [SVG](boards/ant-message.svg) | [1 组](components/ant-message.json) |
| [Ant v6 · Empty](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75731) | [SVG](boards/ant-empty.svg) | [2 组](components/ant-empty.json) |
