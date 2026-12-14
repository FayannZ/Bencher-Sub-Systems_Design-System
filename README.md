# Bencher-Sub-Systems_Design-System

Bencher 子系统设计规范。图层、组件和图标资源同步于 2026-12-14。[打开 Figma 原稿](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System)

## 在项目中使用

- WorkSpace 使用 React 组件、Ant Design 6 主题和公共 CSS 的方式见下节。
- 引入 [bencher.css](styles/bencher.css) 即可使用 43 个品牌 CSS 变量和 10 个字阶类。色值别名使用 `var()`，时长使用毫秒，尺寸使用像素。
- 从 [图标索引](assets/icons/index.json) 查找 5,241 个 Lucide 原稿变体（2,133 outlined、1,658 solid、1,450 duotone）及旧名称使用的兼容图形。品牌标志和 Hero 单元格的两个状态位于 [品牌资源](assets/brand/)。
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
import { Button, ConfigProvider, DataTable, PageLayout, type DataTableColumns } from "@bencher/design-system";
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

`Button` 和 `DataTable` 沿用 AntD Button 和 Table 的交互与类型，保留尺寸、状态、ref、表格行类型以及排序、分页和选择事件。`PageLayout` 用 AntD Layout 组合可选的 `header`、`sidebar`、`footer` 和主内容，默认使用浅色布局变体。通过 `headerProps` 和 `siderProps` 可配置页头和侧栏。在已有页面外壳中可单独导入按钮和表格。

### 间距与响应式栅格

[Spacing 画板](boards/spacing.png) 为 13 类场景定义了 89 条间距规则。每条规则都引用 [42 档基础值](tokens/spacing.json) 中的一档，梯度来自 [Tailwind Spacing UI Kit](https://www.figma.com/design/KV8GRqSZGw9kmhTWI8L07b/Tailwind-Spacing-UI-Kit--Community-?node-id=1-66)。CSS 使用 Figma 变量的 Web 名称。TypeScript 从包根入口或 `@bencher/design-system/theme` 导入 `bencherSpacing` 和类型 `BencherSpacing`，数值单位为 px。

| 场景 | CSS | TypeScript | 默认值 |
| --- | --- | --- | --- |
| 标题与副标题 | `--ws-spacing-content-title-subtitle` | `bencherSpacing.content["title-subtitle"]` | 4 px |
| 功能图标与文字 | `--ws-spacing-inline-icon-text` | `bencherSpacing.inline["icon-text"]` | 8 px |
| 同级卡片换行 | `--ws-spacing-region-cards` | `bencherSpacing.region.cards` | 16 px |
| 流式页头与主体 | `--ws-spacing-shell-header-body` | `bencherSpacing.shell["header-body"]` | 24 px |

在栅格内，主区和辅区的横向距离由栏距承担，卡片不再叠加横向间距。手机上两块面板换行，纵向仍留 16 px。外层页面用 Page 页边距，内层 Stretch 使用 0 px 边距。

```tsx
import { Col, Row, bencherSpacing } from "@bencher/design-system";
import "@bencher/design-system/styles.css";

export function Workspace() {
  return (
    <main style={{ paddingInline: "var(--ws-grid-page-margin)" }}>
      <Row gutter={["var(--ws-grid-gutter)", bencherSpacing.region.cards]}>
        <Col xs={24} md={12} lg={16}>主区</Col>
        <Col xs={24} md={12} lg={8}>辅区</Col>
      </Row>
    </main>
  );
}
```

AntD 的 `Row` 和 `Col` 始终按 24 个逻辑单位划分。[Grid 预设](tokens/grid.json) 的视觉栏数、横向栏距和单侧页边距由视口宽度决定。Figma 手动选择预设，CSS 自动切换。

| 视口宽度 | 视觉栏数 | 栏距 | 单侧页边距 |
| --- | ---: | ---: | ---: |
| < 768 px | 6 | 8 px | 16 px |
| 768–991 px | 12 | 12 px | 16 px |
| 992–1199 px | 12 | 16 px | 24 px |
| ≥ 1200 px | 24 | 16 px | 24 px |

### 主题与公共变量

| 公共 CSS 变量示例 | 用途 |
| --- | --- |
| `--ws-color-primary`、`--ws-color-bg-container` | 工作台操作和容器的语义色 |
| `--ws-font-family`、`--ws-font-size`、`--ws-line-height` | 正文字体、字号和行高 |
| `--ws-font-size-h1`、`--ws-line-height-h1`（H2 同理） | 与 AntD 标题对齐，H1 为 32/40 px，H2 为 28/36 px |
| `--ws-grid-columns`、`--ws-grid-gutter`、`--ws-grid-page-margin`、`--ws-grid-stretch-margin` | 当前视口的视觉栏数、栏间距、页面及内层边距 |
| `--ws-space-4`、`--ws-radius` | 通用间距和圆角 |
| `--ws-button-only-icon-size-sm`、`--ws-button-only-icon-size`、`--ws-button-only-icon-size-lg` | 默认纯图标按钮的图标尺寸，依次为 14、16、18 px |
| `--ws-control-height-sm`、`--ws-control-height` | 小号和常规控件高度 |
| `--ws-shadow-elevated`、`--ws-shadow-button-primary` | 浮层和主按钮阴影 |
| `--ws-shadow-medium` | 随明暗模式切换的双层阴影，可直接赋给 `box-shadow` |
| `--ws-blur-small`、`--ws-blur-small-fill` | 半透明蒙层的 `backdrop-filter` 和 `background-color` |

默认使用亮色。暗色时向 `ConfigProvider` 传入同一主题入口导出的 `bencherDarkTheme`，同时在 `<html>` 设置 `data-bencher-theme="dark"`，使自定义 CSS 和弹层使用一致的模式。品牌蓝 `--bencher-identity-blue`、`--bencher-colorPrimaryBase`、`--ws-color-primary` 和 AntD 的 `colorPrimary` 在明暗两种模式下均为 `#1769FF`。组件选中态和焦点边框引用主色，悬停、按下和浅色背景沿用各自的状态变量。[全部公共变量](styles/tokens.css)

### 阴影与背景模糊

[Shadow 与 Blur 画板](boards/shadow.png) 提供浅色和深色两组效果。每组有 7 档阴影（`xsmall`、`small`、`medium`、`large`、`xlarge`、`xxlarge`、`xxxlarge`）和 5 档模糊。新增效果供页面按需引用，AntD 的浮层和按钮继续使用原有组件规范。

```css
.panel {
  box-shadow: var(--ws-shadow-medium);
}

.overlay {
  background-color: var(--ws-blur-small-fill);
  backdrop-filter: var(--ws-blur-small);
}
```

TypeScript 可从包根入口或 `@bencher/design-system/theme` 导入 `bencherEffects`、`ShadowLevel` 和 `BlurLevel`。在 React 中，`style={{ boxShadow: bencherEffects.light.shadow.medium }}` 设置阴影，`style={bencherEffects.dark.blur.small}` 同时设置模糊与蒙层色。需要自动跟随 `data-bencher-theme` 时使用 CSS 变量。

| 模糊等级 | Figma 面板值 | CSS backdrop-filter |
| --- | ---: | --- |
| none | 0 px | `none`，背景透明 |
| small | 8 px | `blur(4px)` |
| medium | 16 px | `blur(8px)` |
| large | 24 px | `blur(12px)` |
| xlarge | 40 px | `blur(20px)` |

[效果样式](tokens/effects.json) 保留 Figma 原值。构建时按 Figma 的 CSS 导出顺序排列多层投影，将背景模糊值折半，并从[样例图层](figma/nodes/shadow.json)读取填充。浅色蒙层为 20% 白色，深色蒙层为 20% `#344054`。将蒙层放在要模糊的内容上方。

设计改编自 Shawn Mahbub 的 [Shadows & Blurs](https://www.figma.com/community/file/1151805113017054107/shadows-blurs)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。Bencher 统一了命名和排版，并按正式样式校正了浅色 small 示例的绑定。

### 组件和图标

产品组件和类型统一从 `@bencher/design-system` 导入。包转出了 Ant Design 6 的公共 API，保留复合组件、静态方法和泛型。下面列出设计页对应的常用入口。

| 设计页 | 产品代码 |
| --- | --- |
| Layout、Grid | `PageLayout`、`Layout.Header / Sider / Content / Footer`、`Row`、`Col` |
| Button、Icon | `Button`、`Icon`；`startIcon` 和 `endIcon` 可分别显示，也可同时显示 |
| Input、Form | `Input`、`Input.Password / TextArea / Search`、`Form`、`Form.Item / List / useForm` |
| Table、Typography | `Table`、`DataTable`、`Typography.Title / Text / Paragraph / Link` |
| Menu、Tabs、Select | `Menu`、`Tabs`、`Select`，用 `items` 或 `options` 配置子项 |
| Card、Tag、Alert、Empty | `Card`、`Card.Meta`、`Tag`、`Alert`、`Empty`、`EmptyImage`、`ClosedJobImage` |
| Modal、Message | `Modal`、`message`；用 `App.useApp()` 的 `modal` 和 `message` 继承当前主题 |
| Pagination、Checkbox、DatePicker、Switch | `Pagination`、`Checkbox.Group`、`DatePicker.RangePicker`、`Switch` 及各自的基础控件 |
| 品牌组件 | `PixelArrow`、`HeroGridTile`；单元格可随悬停激活，也可由 `active` 控制 |

```tsx
import { Button, Form, Icon, Input, Modal } from "@bencher/design-system";

export function ProjectDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal title="新建项目" open={open} onCancel={onClose} footer={null}>
      <Form onFinish={onClose}>
        <Form.Item name="name" label="项目名称" rules={[{ required: true }]}><Input /></Form.Item>
        <Button type="primary" htmlType="submit"
          startIcon={<Icon name="outlined/plus" />}
          endIcon={<Icon name="outlined/right" />}>创建项目</Button>
      </Form>
    </Modal>
  );
}
```

默认不传图标时，两侧槽位都隐藏。只传一个图标即可单独显示一侧。原有 `icon` 和 `iconPlacement` 用法继续可用。两侧槽位都接受 React 节点。图标可传 `size`、`style`、`ref` 和事件。独立表达含义时传 `label`，纯图标按钮用 `aria-label` 命名。

| 使用场景 | 写法 |
| --- | --- |
| 业务操作跟随 DS 映射 | `<Icon name="role/action.delete" />` |
| 明确指定原稿风格 | `<Icon name="lucide/duotone/heart" />`，也可选 `solid` 或 `outlined` |
| 旧页面直接升级 | 原有 `<Icon name="outlined/delete" />` 继续表示删除，映射到垃圾桶 |
| 直接使用 Ant 图标 | 保留 `import { SearchOutlined } from "@ant-design/icons"` 及 `<SearchOutlined />`，在应用入口引入 DS 公共样式 |

Figma 和 React 共用 85 个用途名。[图标变量](tokens/icons.json) 保存 68 个图形映射和 85 个用途别名。可从 [用途主组件](components/ant-variables-tokens.json) 的实例引用追到 [图标主组件](components/ant-icon.json) 和对应的 SVG。业务代码可用 `role/…` 绑定用途，也可以用完整的 `lucide/<format>/<slug>` 精确选择图形。原稿各风格的覆盖范围不同，TypeScript 会补全实际存在的组合。旧名称与 Lucide 原名重叠时，简写优先保留旧语义。例如，`outlined/delete` 表示删除，`lucide/outlined/delete` 表示退格。

DS 图标继承文字色，双色图形保留原稿的透明度层级。Alert 启用 `showIcon` 后，普通状态使用 16 px 实心图标，带描述时使用 24 px 双色图标。原生 Ant 图标与组件内置图标通过公共 CSS 换图，继续使用原组件的事件、属性与 `twoToneColor`。样式按安装时验证的 Ant SVG 路径识别图标，浏览器需支持 CSS 路径、遮罩及 `:has()`。升级 Ant 图标版本后可重新构建并核对选择器。品牌专名及文件类型另有兼容映射。

[语义映射](assets/icons/roles.json) · [825 个旧名称的取值](assets/icons/aliases.json) · [图标来源](assets/icons/SOURCES.md)

### 职位已关闭

「职位已关闭」插图按空状态所在的容器选择 [Size 变体](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=179-1232)。例如整页中的卡片仍使用 `card`。宽高包含原稿留白。

| `size` | 宽 × 高 | 适用容器 |
| --- | --- | --- |
| `compact` | 67 × 50 px | 下拉结果、窄侧栏 |
| `card`（默认） | 134 × 100 px | 职位卡片、仪表盘区块 |
| `panel` | 201 × 150 px | 弹窗、抽屉的主内容区 |
| `page` | 268 × 200 px | 独占主内容区的空页面 |

```tsx
import { Empty, ClosedJobImage } from "@bencher/design-system";
import "@bencher/design-system/styles.css";

export function ClosedJob() {
  return <Empty image={<ClosedJobImage size="page" />} description="职位已关闭" />;
}
```

也可以使用 `<EmptyImage type="closed-job" size="panel" />`。旧用法省略 `size` 时保持卡片尺寸。引入公共样式后，AntD 的图片区域随这张插图的高度变化。未指定 `alt` 时，读屏软件读取 `description` 中的状态文案。

尺寸类型为 `ClosedJobImageSize`。在包入口读取 `closedJobImageSizes.panel.width` 或在 CSS 中使用 `--ws-empty-closed-job-panel-width` 和 `--ws-empty-closed-job-panel-height`。四档共用同一份矢量图。

[Empty Image 插图](assets/empty/) 包含 `default`、`simple`、`custom` 和 [`closed-job`](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=103-4432)。需要图片地址时，可从同一入口导入 `emptyImages` 并读取 `emptyImages["closed-job"]`。所有插图都随包交付。

### 已有页面迁移

把 WorkSpace 外层 `ConfigProvider` 接到 DS 主题后，直接从 `antd` 导入的已有组件也会继承该配置。管理布局的内层 `ConfigProvider` 及页面 CSS 仍可覆盖它。例如，要让管理页小按钮跟随 DS 的高度，需一并检查外层和内层的 `token.controlHeightSM`、`components.Button.controlHeightSM` 以及显式的 CSS 高度。

### 同步设计改动

公共 CSS 和主题在构建时读取同一份 Figma 快照。常规控件高度取自 [Seed](tokens/ant-v6/seed.json) 的 `controlHeight`，小号和大号取自 [Map](tokens/ant-v6/map.json) 的 `controlHeightSM/LG`；各组件的专属参数来自 [Components](tokens/ant-v6/components.json)。浮层阴影取自 [Modal 默认图层](components/ant-modal.json) 的叠加阴影。

同步快照后运行 `npm ci` 和 `npm test`，将有差异的 `styles/tokens.css` 与 `dist/` 一起提交。Git 包自带 ESM 和类型声明。只在业务 CSS 中覆写变量会影响引用该变量的元素；需要同时调整现有 AntD 组件时，更新源 token 并重新构建，或在消费端显式覆盖主题。

## 设计资源索引

共 29 页，记录 226,402 个图层节点，其中 21,137 个图层自身设为隐藏。123 个组件集含 2,728 个变体，另有 5,344 个独立组件，共 8,072 个变体或独立组件。组件总览、阴影和间距规范画板使用 PNG。Icon 画板保留 Figma 导出的分区和文字，按原始节点坐标嵌入 5,241 个单独导出的 SVG。组件 JSON 提供节点 ID、组件键、属性、尺寸、默认图层树和原型交互。每个变体的 `style` 指向同一文件 `styles` 数组中的布局、填充、描边和变量绑定。页面和组件可通过节点 ID 回到原稿。[页面清单](figma/pages.json) · [Figma 图层目录](figma/layers/) · [原始品牌变量与模式](tokens/brand.json)

每页的 `nodeSnapshot` 指向 [完整图层清单](figma/nodes/)。清单按 Figma 原顺序记录每个节点的 ID、父节点和本层 `visible`，包括隐藏实例的子层。实例保留组件引用和可配置属性，文字和图形保留对应的样式记录。位图填充的原图按 Figma 图像哈希保存在 [位图目录](assets/images/)。祖先隐藏时，子层自身仍可标记为可见。组件目录中的 `defaultLayer` 供快速查看；按任意变体 ID 在对应的 `nodeSnapshot` 中沿 `parent` 查找即可得到该变体的子树。交互控件的内部图层通过原生控件的状态、插槽和属性使用，例如 `Form.Item` 的帮助文字、`Table` 的展开行和按钮的两个图标。

下面的命令会列出禁用实心按钮的直接子层和可见性开关。

```sh
jq '.layers[] | select(.parent == "2:49714") | {id, name, visible, propertyReferences}' figma/nodes/ant-button.json
```

组件的实际变体与 Figma 变量说明表有出入时，交付值取对应变体里的图层尺寸。原始说明表保存在 `tokens/ant-v6`。例如小号纯图标按钮的默认图标是 14 px，按钮点击区域是 24 × 24 px，小号正文字号仍为 12 px。Button 的图标尺寸随尺寸、形状、状态和槽位变化，交互样式包含在包的公共样式入口中。

运行 `npm test` 会比较浅色和深色主题的公开值，编译消费方类型，并核对图层、图标变量与用途主组件之间的引用。运行 `npm run test:browser` 会打包实际交付物，在独立消费项目中编译 TypeScript，测量所有 Button 变体和其他组件的代表性尺寸，验证左右图标的显示、隐藏和替换。可使用 `npx playwright-core install chromium` 安装 Chromium，或通过 `CHROMIUM_EXECUTABLE_PATH` 指定本地 Chrome 的可执行文件。

同步图层时，在 Figma MCP 中运行 [逐页读取函数](scripts/figma-page-layers.js)。用[独立盘点函数](scripts/figma-layer-inventory.js)统计节点数、自身隐藏数以及先序遍历的 ID、父 ID、可见性指纹。将清单 `[{id,count,hidden,h}, ...]` 保存为 `inventory.json`，分段结果按 `2_7-0.json`（页 ID 与起始序号）命名，然后运行 `node scripts/import-page-layers.mjs <目录>` 和 `npm test`。导入和测试都会核对父子关系、隐藏状态、样式引用与组件键。

| Figma 页面 | 离线画板 | 组件定义 |
| --- | --- | --- |
| [01 · Bencher Design](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=0-1) | [SVG](boards/bencher-design.svg) | — |
| [02 · 品牌组件 Brand components](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-2) | [SVG](boards/brand-components.svg) | [2 组](components/brand-components.json) |
| [03 · 字阶 Typography](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-3) | [SVG](boards/typography.svg) | — |
| [04 · 阴影 Shadow](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=148-774) | [PNG](boards/shadow.png) | [14 个阴影、10 个模糊样式](tokens/effects.json) |
| [05 · 间距 Spacing](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=162-760) | [PNG](boards/spacing.png) | [42 个基础值、89 个场景变量](tokens/spacing.json) |
| [Ant v6 · Components overview](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-4) | [PNG](boards/ant-components-overview.png) | [1 组](components/ant-components-overview.json) |
| [Ant v6 · Variables & tokens](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-5) | [SVG](boards/ant-variables-tokens.svg) | [85 组](components/ant-variables-tokens.json) |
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
| [Ant v6 · Icon](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75725) | [完整画板](boards/ant-icon.svg) · [尺寸示例](boards/ant-icon-sizes.svg) | [5,242 组](components/ant-icon.json) · [图标索引](assets/icons/index.json) |
| [Ant v6 · Pagination](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75726) | [SVG](boards/ant-pagination.svg) | [4 组](components/ant-pagination.json) |
| [Ant v6 · Checkbox](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75727) | [SVG](boards/ant-checkbox.svg) | [2 组](components/ant-checkbox.json) |
| [Ant v6 · DatePicker](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75728) | [SVG](boards/ant-datepicker.svg) | [10 组](components/ant-datepicker.json) |
| [Ant v6 · Switch](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75729) | [SVG](boards/ant-switch.svg) | [6 组](components/ant-switch.json) |
| [Ant v6 · Message](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75730) | [SVG](boards/ant-message.svg) | [1 组](components/ant-message.json) |
| [Ant v6 · Empty](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75731) | [SVG](boards/ant-empty.svg) | [3 组](components/ant-empty.json) |
