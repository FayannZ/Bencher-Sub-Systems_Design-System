# Bencher-Sub-Systems_Design-System

Bencher 子系统设计规范。此版本由 Figma MCP 从 2026-12-09 的设计文件导出。[打开 Figma 原稿](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System)

## 在项目中使用

- 引入 [bencher.css](styles/bencher.css) 即可使用 15 个品牌 CSS 变量和 6 个字阶类。色值别名使用 `var()`，时长使用毫秒，尺寸使用像素。
- 从 [图标索引](assets/icons/index.json) 按名称、类别和风格查找 825 个原始 SVG。品牌标志和 Hero 单元格的两个状态位于 [品牌资源](assets/brand/)。
- 查阅 [Ant v6 规范表](tokens/ant-v6/) 中的 Seed、Map、Alias、Components、Colors、Responsive 和 Text Styles。JSON 保留原表中的明暗值、响应式列和别名，颜色透明度独立记录。

```css
@import "./styles/bencher.css";

.primary-action {
  background-color: var(--bencher-action-primary);
}
```

字阶类使用 Figma 指定的 Geist、Geist Mono、Noto Sans SC 和 Share Tech Mono。使用方加载字体后即可获得对应字形。[文字样式定义](typography/styles.json) · [双语字阶样张](typography/specimens.json)

## 设计资源索引

共 26 页，含 122 个组件集和 18 个独立组件，合计 2,741 个变体或独立组件。画板保留 Figma 原生导出的外观，含位图的组件总览使用 PNG。组件 JSON 提供节点 ID、组件键、属性、尺寸、默认图层树和原型交互。每个变体的 `style` 指向同一文件 `styles` 数组中的布局、填充、描边和变量绑定。页面和组件可通过节点 ID 回到原稿。[页面清单](figma/pages.json) · [Figma 图层目录](figma/layers/) · [原始品牌变量与模式](tokens/brand.json)

| Figma 页面 | 离线画板 | 组件定义 |
| --- | --- | --- |
| [01 · Bencher Design](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=0-1) | [SVG](boards/bencher-design.svg) | — |
| [02 · 品牌组件 Brand components](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-2) | [SVG](boards/brand-components.svg) | [2 组](components/brand-components.json) |
| [03 · 字阶 Typography](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-3) | [SVG](boards/typography.svg) | — |
| [Ant v6 · Components overview](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-4) | [PNG](boards/ant-components-overview.png) | [1 组](components/ant-components-overview.json) |
| [Ant v6 · Variables & tokens](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-5) | [SVG](boards/ant-variables-tokens.svg) | — |
| [Ant v6 · Layout](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-6) | [SVG](boards/ant-layout.svg) | [7 组](components/ant-layout.json) |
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
