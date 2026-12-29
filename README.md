# Bencher-Sub-Systems_Design-System

Bencher 子系统设计规范。窄屏展开时导航字标保持单行，收起时只显示官方像素箭头。[打开 Figma 原稿](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System)

## 在项目中使用

- WorkSpace 使用 React 组件、Ant Design 6 主题和公共 CSS 的方式见下节。
- 引入 [公共样式](styles/styles.css) 即可使用 115 个品牌变量、75 个字阶类及圆角、卡片样式。色值别名使用 `var()`，时长使用毫秒，尺寸使用像素。
- 从 [图标索引](assets/icons/index.json) 查找 5,241 个 Lucide 原稿变体（2,133 outlined、1,658 solid、1,450 duotone）、15 个 Pixel Duotone 题卡图标及旧名称使用的兼容图形。品牌标志、一级页面标题竖标和 Hero 单元格的两个状态位于 [品牌资源](assets/brand/)。
- 查阅 [Ant v6 规范表](tokens/ant-v6/) 中的 Seed、Map、Alias、Components、Colors、Responsive 和 Text Styles。JSON 保留原表中的明暗值、响应式列和别名，颜色透明度独立记录。

```css
@import "./styles/styles.css";

.primary-action {
  color: var(--ws-color-on-primary);
  background-color: var(--ws-color-primary);
}
```

中英文分别绑定 [Noto Sans SC 和 Inter](tokens/typography.json)。公共样式随包加载本地 WOFF2 字体，按 Unicode 范围加载实际使用的字形分片。混排字体栈将 Inter 放在前面，让英文优先使用 Inter，中文使用 Noto Sans SC。构建时请保留 CSS 引用的字体资源。常规字体来自 Fontsource Variable 5.3.2，保留 [Inter 许可](styles/fonts/inter/LICENSE) 和 [Noto Sans SC 许可](styles/fonts/noto-sans-sc/LICENSE)。[文字样式定义](typography/styles.json) · [双语字阶样张](typography/specimens.json)

### 数据、营销标题与字形样张

[43 个本地字阶变量](tokens/typography.json) 定义字体、字号、行高和字重。数字和营销字体随包提供 Vercel Geist v1.10.0 的 WOFF2 文件及[许可](styles/fonts/geist/OFL.txt)。应用无需连接字体服务。

```tsx
import { NumericText, MarketingText, GlyphInspector } from "@bencher/design-system";
import "@bencher/design-system/styles.css";

export function TypeSamples() {
  return <>
    <NumericText>已处理 128,960 条 · 98.6% · 09:30 · 12px</NumericText>
    <MarketingText face="Square" level="H0">BENCHER AI</MarketingText>
    <GlyphInspector face="Square" view="Anchors" />
  </>;
}
```

- `NumericText` 接受字符串或数字。独立数字使用 Geist Mono，中文和英文沿用各自的字体。表格可在数值列的 `render` 中使用它。标识符和色值可保留原来字体。公共变量为 `--bencher-fontFamily-Numeric`，数据样式示例为 `.bencher-numeric-base-regular`。
- `MarketingText` 渲染可选择的英文正文，默认使用品牌色。五种字形为 `Square`、`Grid`、`Circle`、`Triangle`、`Line`。H0、H1、H3 的字号和行高分别为 48/56、28/40、20/28 px。可使用 `.bencher-marketing-pixel-square-h0` 等样式单独设置字阶。
- `GlyphInspector` 展示 Figma 原稿中大写 A 的 [10 个样张](assets/typography/)。每种字形都支持 `Solid` 和 `Anchors` 两种视图，默认 480 × 232 px。其他营销文案使用 `MarketingText`。
- 日期面板将星期与日期分别设为 Inter 和 Geist Mono，翻页按钮使用图标库中的 4 个导航图标。月份、年份、周起始日和当天标记随语言和真实日期变化。

## 全局一级页面标题

[标题组件与六个变体](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=808-830) · [明暗主题、换行示例和规范](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=805-760) · [竖标主组件](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=805-766) · [竖标 SVG](assets/brand/pixel-bar.svg)

Bencher 和各作业平台共用 A3 像素投影标题。一级菜单直达的页面在主内容区使用一次 `PixelPageTitle`，例如「我的题目」「项目必修」「领题中心」。详情、编辑、独立作业、质检、复核、返修等下钻页面，以及导航、页签、卡片、分区、弹窗和抽屉的标题不使用。具体层级以菜单与页面的映射为准。

| 元素 | 尺寸与位置 |
| --- | --- |
| 左侧竖标 | `PixelBar` 固定 **12 × 32 px**，左缘与筛选栏或正文对齐。顶边距首行上沿 4 px，下缘与首行 A3 投影底边在 36 px 处齐平，底部留 4 px。保留竖标末端的 4 px 错位方格。 |
| 标题 | 文字在 (20, 0) 起排，与竖标相距 8 px。H1 字号 28 px，行高 40 px，字重 700。中文 Noto Sans SC，英文 Inter，独立数字 Geist Mono。 |
| A3 投影 | 透明底纹置于文字下层，左上角为 (12, 0)。按字形覆盖率以 4 × 4 px 为一格采样，向右、向下各错一格。格子的不透明度为 5.7%、10.6%、15.7%、22.6%。保留完整的前景文字。 |
| 颜色 | 竖标主体和投影使用 `identity/blue`（`#1769FF`），竖标左下角一格使用 `identity/navy`（`#153A78`）。明暗主题保持品牌色，前景文字跟随主题。 |
| 操作 | 刷新等操作放在 H1 外，紧随文字并留 8 px。底纹最多延伸到操作区起点。空间不足时把操作移到下一行。 |
| 可访问性 | 标题保留可选中的 H1 文本。装饰图层对读屏隐藏，不接受点击或焦点。强制颜色模式关闭投影。 |

### 长度和换行

投影跟随实际字形。文字、字体、排版宽度变化都要重新采样，包括四个字换成另外四个字的情况。禁止按字数拉伸或重复平铺旧图。英文、数字和混排以实际排版宽度为准。

每行文字左、右各预留 8 px。投影画布覆盖最长行的文字宽度加 16 px，高度等于行数乘 40 px，装饰不占据文字的排版宽度。多行标题逐行绘制，所有行的文字左缘相同。竖标及衔接像素只在首行出现，收尾散格只在末行出现。父级避免裁掉右侧 8 px 的装饰。

| 示例 | 最长行文字宽 | 透明投影尺寸 | 标题布局尺寸 |
| --- | ---: | ---: | ---: |
| 项目 | 56 px | 72 × 40 px | 76 × 40 px |
| 我的题目、领题中心、项目必修 | 112 px | 128 × 40 px | 132 × 40 px |
| 复核工作台 | 140 px | 156 × 40 px | 160 × 40 px |
| 项目成员权限管理 | 224 px | 240 × 40 px | 244 × 40 px |
| 项目成员 / 权限管理（两行） | 112 px | 128 × 80 px | 132 × 80 px |

### 在 Figma 中换标题

1. 插入 `Bencher / Pixel page title`，切换「标题」变体会同时更换文字和投影。六个预设均复用现有 `Bencher / Pixel bar`。
2. 自定义标题时，原生文字覆盖不会重绘矢量投影。在完整仓库内打开 [投影导出工具](tools/pixel-title.html)，输入最终文案和文字区最大宽度（不含左侧 20 px）。可手动换行。浏览器提示字体回退时，先选取对应字体再导出。
3. 在品牌页复制一个匹配的变体或为本地示例创建可编辑副本。修改文字后重新核对中、英、数字各段的字体变量。在标题容器内用新 SVG 替换原投影，设置绝对位置 (12, 0)，关闭裁剪，保持原尺寸。四组路径绑定 `identity/blue` 并保留各自的原始透明度。单独编辑文字层时勿将标题转曲。
4. 投影采样代码与产品组件共用。若改动采样或文字分段逻辑，运行 `node scripts/generate-pixel-title.mjs` 更新导出工具。

### 在网页中使用

在入口引入一次公共样式。直接传标题字符串，无需按长度选择资源，也无需再叠加 `PixelBar`。组件随文字、字体加载和容器尺寸变化重绘，服务端先输出语义化标题和竖标。单独使用 `PixelBar` 时保留 4 px 顶部偏移，不要再向上移动。

```tsx
import "@bencher/design-system/styles.css";
import { PixelPageTitle } from "@bencher/design-system";

export function PageHeading({ title }: { title: string }) {
  return <PixelPageTitle>{title}</PixelPageTitle>;
}
```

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

### 图标尺寸和折叠箭头

[Icon Size](tokens/icon-sizes.json) 提供 11 档基础尺寸和 12 个箭头语义变量。用 `bencherIconSizes.size[16]` 或 `var(--ws-icon-size-16)` 指定通用图标边长。折叠标题右侧的箭头对齐首行，展开收起时只切换方向。

```tsx
import { Chevron, LoadingImage } from "@bencher/design-system";
import "@bencher/design-system/styles.css";

<Chevron textStyle="H2" direction="right" />
<LoadingImage size="panel" />
```

`Chevron` 的 `textStyle` 与 Figma 同名，默认 H0。方向可选 `down`（默认）、`right` 和 `up`。H0、H1、H2 分别为 32、24、20 px，H3、Huge 和 H4 为 16 px，Large 为 14 px，Base、Small、XSmall、XXSmall 与 Select 为 12 px。可通过 `bencherIconSizes.chevron.H2` 或 `var(--ws-icon-chevron-h2)` 读取。参见[箭头画板](boards/chevron.svg)及[尺寸索引](boards/icon-size.png)。

`LoadingImage` 复用支持减弱动态效果的加载插图。全页 page 默认 268 × 200，视口小于 768 px 时缩至 panel，面板 panel 为 201 × 150，卡片 card 为 134 × 100。由外层状态区域提供无障碍提示。

### 工作台布局与导航

[导航层级示例](boards/navbar.png)展示一级页面沿用偏好，独立作业页初始收起，可临时展开。返回一级页面时恢复偏好。224 px 侧栏展开时，桌面课程页在 1184 px 仍为单栏，1185 px 起为双栏。分栏取决于可用内容宽度是否超过 850 px。

`WorkspaceLayout` 对应 [WS / Layout](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=449-174412)。主区上边距 24 px、下边距 32 px。可用容器宽度达到 992 px 时，主框左右内边距各 48 px，小于该宽度时各 16 px。通用栅格的外边距保持不变。容器宽度大于 930 px 时展开侧栏为 224 px，其余为 140 px。收起时为 60 px，宽度不超过 540 px 时为 52 px。高度不超过 480 px 时缩小上下留白。通用 `PageLayout` 的侧栏默认值仍为 256 px。

```tsx
import {
  WorkspaceLayout, WorkspaceDocumentButton, FilterRow, Input, Select,
} from "@bencher/design-system";
import { PencilSolidIcon } from "@bencher/design-system/icons";
import "@bencher/design-system/styles.css";

export function Workbench({ openDocs }: { openDocs: () => void }) {
  return (
    <WorkspaceLayout
      navigation={{
        items: [
          { key: "course", label: "项目必修" },
          { key: "tasks", label: "领题中心", icon: <PencilSolidIcon size={20} /> },
        ],
        defaultSelectedKey: "course",
      }}
      documentButton={<WorkspaceDocumentButton onClick={openDocs} />}
    >
      <FilterRow>
        <Input.Search placeholder="搜索题号、分类或专家" />
        <Select placeholder="全部状态" />
        <Select placeholder="全部二级分类" />
        <Select placeholder="全部专家" />
      </FilterRow>
    </WorkspaceLayout>
  );
}
```

- `Navbar`（也导出为 `WorkspaceSidebar`）和 `NavbarItem` 可单独使用。224 px 展开时显示 28 px 的 `PixelArrow` 和 28 px 单行字标。140 px 窄屏展开时标志缩至 24 px，字标缩至 20 px，保持单行。60 和 52 px 收起时仅显示居中的 32 px 标志。独立使用 `Navbar` 时，设置 `collapsed={true}` 会将侧栏宽度限制在 60 px 以内，52 px 的移动端侧栏仍保持 52 px。展开时恢复原宽度。传入 `brand` 可整体替换品牌区。用 `account` 传入 24 px 头像按钮，用 `accountDetails` 单独传入姓名和角色标签。只有 224 px 显示姓名和标签，140 px 时头像左对齐菜单图标，收起时头像居中。已有的自定义 `account` 内容会完整保留。用 `icon` 自定义菜单项图标。品牌字标专用 [Share Tech Mono Regular](styles/fonts/share-tech-mono/OFL.txt) 随包提供，正文仍使用 Inter 和 Noto Sans SC。仅 WT 顶部默认导航字标使用 700。Share Tech Mono 只有 Regular，Figma 与浏览器均使用同色 0.04em 描边模拟粗体，浏览器关闭合成加粗。通用品牌字标、菜单文字和自定义 `brand` 保持原样。
- `WorkspaceGrid` 是背景装饰网格，传入 `grid={false}` 可关闭。`WorkspaceCourse` 通过 `heading`、`outline`、`children` 和 `references` 放入页头、目录、正文和参考资料。主区可用宽度不超过 850 px 时，目录变为可展开的单列。`WorkspaceCourseOutline` 的 `expanded` 和 `onExpandedChange` 可以控制展开状态。`WorkspaceCourseCover` 提供 16∶9 封面，通过 `chapter`、`heading`、`series`、`points`、`caption` 填入章节、标题、系列名、要点和字幕。
- `FilterRow` 在 4 个或更多可见控件时等分宽度。搜索框与附带按钮计为一个控件。条件渲染、`hidden` 和内联 `display: none` 可从计数中排除。
- 纵向 `Menu` 默认图标为 20 px，悬停、按下、危险和禁用变体为 14 px。工作台 `Navbar` 的默认图标在各状态下保持 20 px。传入显式尺寸可覆盖默认值。
- 表头使用 [Bencher · Table](tokens/table.json) 的浅深模式值。保留原始 Ant v6 说明表，产品使用 `bencherTheme.components.Table` 或 `bencherDarkTheme.components.Table`。例如 `--ant-Table-headerBg` 引用 `--ws-table-header-bg`，浅色默认值为 `#e9edf3`。

### 专家必读

在 `WorkspaceLayout` 的 `documentButton` 插槽里传入 `<WorkspaceGuide {...props} />` 即可联动入口和弹窗。已有点击逻辑可继续使用 `WorkspaceDocumentButton`。两者在工作台中均采用 72 × 72 px 点击区和 54 px 图形。独立使用 `GuideLauncher` 时按 Button 页使用 72 px 图形。悬停和按下只移动图形。

```tsx
import { WorkspaceGuide } from "@bencher/design-system";

export function Reading({ qrSrc }: { qrSrc?: string }) {
  return <WorkspaceGuide
    roleLabel="出题专家"
    documents={[{
      icon: "usage",
      title: "专家工作台使用指南",
      description: "从领题到结算的出题流程",
      href: "/help/expert",
    }]}
    feedback={{ groupName: "项目答疑群", qrSrc }}
  />;
}
```

调用方按角色提供有权限的文档链接，支持 HTTP(S) 地址、站内绝对路径和页内锚点。图标可用 `usage`、`quality`、`review`、`policy`、`growth` 或自定义图形。没有文档和未发布群码时分别显示缺省提示。设计示意码仅保存在 Figma 归档，请使用当前项目的真实群码。可用内容宽度不足 774 px 时文档和反馈群改为单列，关闭或按 Esc 后焦点回到入口。

#### WS 与 TF 的 Navbar 开合规则

[三种导航状态、主框宽度与流程图](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=560-10915)

WS 和 TF 所有角色、项目和语言版本共用以下规则。宿主在首次渲染前解析页面，提供层级、所属菜单和独立页面标识。菜单直接对应的页面是一级页。独立占用主框的详情、编辑、作业、质检、复核、返修及更深层页面均按二级页处理。路径段数、项目和角色前缀、筛选参数、点击次数都不决定层级。

| 场景 | Navbar 状态 |
| --- | --- |
| 首次进入一级页、一级菜单间切换 | 初始展开，之后沿用一级页手动偏好。 |
| 点击、深链、刷新、前进或后退进入二级页 | 首帧收起并同步扩宽主框，所属一级菜单保持选中。 |
| 二级页内手动展开或收起 | 立即生效，仅限本次停留。保留输入、焦点与滚动上下文，作业进度栏和批注栏独立。 |
| 抽屉、弹窗、预览浮层、Tab、筛选、分页、编辑、语言切换、窗口缩放 | 保留状态。跨断点仅更新对应宽度。 |
| 切题、切换独立作业页、离开后重入 | 重新收起，即使同一题目也不恢复上次临时展开。 |
| 返回一级页 | 恢复一级页偏好，默认展开。二级操作不写入一级页或个人工作台的偏好。 |
| 选择工作台、Bencher 个人工作台 | WS 选择页隐藏 Navbar。个人工作台保留自身行为。 |

| 视口宽度 | 展开 | 收起 | 主框增加 |
| --- | ---: | ---: | ---: |
| > 930 px | 224 px | 60 px | 164 px |
| 541–930 px | 140 px | 60 px | 80 px |
| ≤ 540 px | 140 px | 52 px | 88 px |

工作台铺满视口时按上表取值，嵌入式布局按实际容器宽度计算。复用现有布局变量、网格、内外间距和滚动方式。窄栏保留 20 × 20 px 一级图标、选中态、提示、紧凑品牌返回链接和账号入口。头像与 24 × 24 px 收放按钮沿中线纵向排列。按钮支持 Tab 聚焦及 Enter、空格触发。收起时图标指向展开方向，按钮名为「展开侧栏」，`aria-expanded=false`。展开时方向反转，按钮名为「收起侧栏」，`aria-expanded=true`。

**宿主受控接入**

在路由出口上层常驻调用 `useWorkspaceNavbar`。按解析结果更新 `page`，切勿在路由变化时用 `key` 重建布局或编辑器。独立页的 `pageId` 应区分系统、项目、作业类型和题号，例如 `ws:project1:review:42`。弹层、Tab、语言和筛选不进入标识。隐藏导航时仍要传入 `hidden`，使上一次二级页停留结束。通用 `Navbar` 和 `WorkspaceLayout` 的默认行为及已有受控属性保持不变。

```tsx
import { WorkspaceLayout, useWorkspaceNavbar, type WorkspacePage,
  type NavbarEntry } from "@bencher/design-system";
import type { ReactNode } from "react";

function ProjectShell({ page, items, navigate, account, children }: {
  page: WorkspacePage;
  items: NavbarEntry[];
  navigate: (key: string) => void;
  account: ReactNode;
  children: ReactNode;
}) {
  const { selectedKey, collapsed, onCollapsedChange } = useWorkspaceNavbar(page);
  if (page.level === "hidden") return <>{children}</>;
  return (
    <WorkspaceLayout collapsed={collapsed} onCollapsedChange={onCollapsedChange}
      navigation={{ items, selectedKey, onSelect: navigate, account,
        brand: <a href="/personal" aria-label="返回个人工作台">{collapsed ? "AI" : "Bencher AI"}</a> }}>
      {children}
    </WorkspaceLayout>
  );
}
```

**回归路径**

- WS 出题端从「领题中心 → 继续出题」和「我的题目 → 查看详情」进入同一作业页，均传入 `{ level: "secondary", menuKey: "tasks", pageId: "ws:project1:edit:42" }`。选中「我的题目」并收起。
- WS 质检及复核端从「题目列表」打开详情抽屉，仍传 `{ level: "primary", menuKey: "queue" }`。进入质检或复核工作台后收起。手动展开再切换批注 Tab，保持展开。返回列表恢复原偏好。
- TF「专家工作台」「上传题目」「我的题目」均为一级页。进入独立题目详情及返修页时分别使用不同的 `pageId`，两次都收起，父菜单均为「我的题目」。
- `npm test` 检查服务端首帧与通用默认值。`npm run test:browser` 从打包产物验证受控交互、切题、刷新、历史记录、键盘和 931、930、541、540 px 的实际宽度。浏览器用例见 [导航测试](test/navbar-browser.mjs) 和 [受控宿主](test/browser-app.tsx)。

### 间距与响应式栅格

[间距变量](tokens/spacing.json) 为 13 类场景定义了 93 条间距规则，包含 [Spacing 画板](boards/spacing.png) 中的 90 条规则、工作台主框横向内距和 [Alert 画板](boards/ant-alert.svg) 的两条专用内距规则。每条规则都引用 [42 档基础值](tokens/spacing.json) 中的一档，梯度来自 [Tailwind Spacing UI Kit](https://www.figma.com/design/KV8GRqSZGw9kmhTWI8L07b/Tailwind-Spacing-UI-Kit--Community-?node-id=1-66)。CSS 使用 Figma 变量的 Web 名称。TypeScript 从包根入口或 `@bencher/design-system/theme` 导入 `bencherSpacing` 和类型 `BencherSpacing`，数值单位为 px。

| 场景 | CSS | TypeScript | 默认值 |
| --- | --- | --- | --- |
| 标题与副标题 | `--ws-spacing-content-title-subtitle` | `bencherSpacing.content["title-subtitle"]` | 4 px |
| H0 标题与副标题（无副标题时不预留） | `--ws-spacing-content-title-subtitle-h0` | `bencherSpacing.content["title-subtitle-h0"]` | 12 px |
| 功能图标与文字 | `--ws-spacing-inline-icon-text` | `bencherSpacing.inline["icon-text"]` | 8 px |
| 同级卡片换行 | `--ws-spacing-region-cards` | `bencherSpacing.region.cards` | 16 px |
| 工作台主框左右内距（容器 ≥ 992 px） | `--ws-spacing-shell-inline` | `bencherSpacing.shell.inline` | 48 px |
| Alert 带描述（含横幅）左右内距 | `--ws-spacing-inset-alert-description-x` | `bencherSpacing.inset["alert-description-x"]` | 16 px |
| Alert 带描述（含横幅）上下内距 | `--ws-spacing-inset-alert-description-y` | `bencherSpacing.inset["alert-description-y"]` | 16 px |
| 一级分区之间（含独立提示区） | `--ws-spacing-region-sections` | `bencherSpacing.region.sections` | 48 px |
| 流式页头与主体 | `--ws-spacing-shell-header-body` | `bencherSpacing.shell["header-body"]` | 36 px |

提供描述时，浅色和深色主题的 `Alert.withDescriptionPadding` 均按 Bencher 主组件生成，覆盖 Ant 参考表的旧值。未提供描述时保持上下 8 px、左右 12 px。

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
| 992–1199 px | 12 | 16 px | 32 px |
| ≥ 1200 px | 24 | 16 px | 32 px |

### 主题与公共变量

| 公共 CSS 变量示例 | 用途 |
| --- | --- |
| `--ws-color-primary`、`--ws-color-bg-container` | 工作台操作和容器的语义色 |
| `--ws-font-family`、`--ws-font-size`、`--ws-line-height` | 正文字体、字号和行高 |
| `--ws-font-size-h1`、`--ws-line-height-h1`（H2、H4 同理） | 与 AntD 标题对齐，H1 为 28/40 px，H2 为 26/36 px，H4 为 18/28 px，行高变量为无单位倍率 |
| `--bencher-Alert-fontWeightTitle` | Alert 标题字重为 500，描述文字保持 400 |
| `--ws-grid-columns`、`--ws-grid-gutter`、`--ws-grid-page-margin`、`--ws-grid-stretch-margin` | 当前视口的视觉栏数、栏间距、页面及内层边距 |
| `--ws-alert-border-radius` | Alert 所有尺寸的四角均为 8 px，含横幅、带描述、描边与填充样式。内嵌操作按钮沿用 Button 规范 |
| `--ws-space-4`、`--ws-radius` | 通用间距和圆角 |
| `--ws-button-only-icon-size-sm`、`--ws-button-only-icon-size`、`--ws-button-only-icon-size-lg` | 默认纯图标按钮的图标尺寸，依次为 14、16、18 px |
| `--ws-control-height-sm`、`--ws-control-height` | 小号和常规控件高度 |
| `--ws-shadow-elevated`、`--ws-shadow-button-primary` | 浮层阴影、主按钮投影（浅深色均为 `none`） |
| `--ws-shadow-medium` | 随明暗模式切换的双层阴影，可直接赋给 `box-shadow` |
| `--ws-blur-small`、`--ws-blur-small-fill` | 半透明蒙层的 `backdrop-filter` 和 `background-color` |

主按钮的实心、描边、虚线等形态均无投影。`Button/primaryShadow` 同时生成公共变量与两套主题的 `Button.primaryShadow`。普通按钮、危险按钮、键盘焦点提示单独管理。内部主操作（例如 Modal 确认按钮）随外层 DS 主题生效。

标签栏宽度足够时，更多按钮及其 SVG 路径一起隐藏。只有标签溢出时才显示更多入口。原生图标替换由 `scripts/generate-native-icon-styles.mjs` 生成，路径继承实际父级的显隐。升级时同时更新组件包、主题与 `styles.css`，移除为规避该问题添加的局部省略号隐藏规则。

默认使用亮色。暗色时向 `ConfigProvider` 传入同一主题入口导出的 `bencherDarkTheme`，同时在 `<html>` 设置 `data-bencher-theme="dark"`，使自定义 CSS 和弹层使用一致的模式。标志使用的品牌蓝 `--bencher-identity-blue` 固定为 `#1769FF`。`--bencher-colorPrimaryBase`、`--ws-color-primary` 和 AntD 的 `colorPrimary` 在亮色下为 `#1769FF`，暗色下为 `#8BB4FF`。实心主色上的文字和图标用 `--ws-color-on-primary`，亮色为 `#FFFFFF`，暗色为 `#101826`。组件选中态和焦点边框引用主色，悬停、按下和浅色背景沿用各自的状态变量。[全部公共变量](styles/tokens.css)

### 阴影与背景模糊

[Shadow 与 Blur 画板](boards/shadow.png) 提供浅色和深色两组效果。每组有 8 种阴影（`xsmall`、`small`、`medium`、`medium-left`、`large`、`xlarge`、`xxlarge`、`xxxlarge`）和 5 档模糊。新增效果供页面按需引用，AntD 的浮层和按钮继续使用原有组件规范。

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
| 工作台 | `WorkspaceLayout`、`Navbar`、`WorkspaceSidebar`、`NavbarItem`、`WorkspaceCourse`、`WorkspaceCourseOutline`、`WorkspaceCourseCover`、`WorkspaceGrid`、`WorkspaceDocumentButton`、`FilterRow` |
| Layout、Grid | `PageLayout`、`Layout.Header / Sider / Content / Footer`、`Row`、`Col` |
| 专家必读 | `WorkspaceGuide`、`GuideLauncher`、`GuideArtwork`、`GuideModal`、`GuideContent`、`GuideDocumentRow`、`GuideIcon`、`GuideFeedback`、`GuideQRCode` |
| Button、Icon | `Button`、`Icon`；`startIcon` 和 `endIcon` 可分别显示，也可同时显示 |
| Input、Form | `Input`、`Input.Password / TextArea / Search`、`Form`、`Form.Item / List / useForm` |
| Table、Typography | `Table`、`DataTable`、`Typography.Title / Text / Paragraph / Link` |
| Menu、Tabs、Select | `Menu`、`Tabs`、`Select`，用 `items` 或 `options` 配置子项 |
| Card、Tag、Alert、Empty | `Card`、`Card.Meta`、`Tag`、`Alert`、`Empty`、`EmptyImage`、`ClosedJobImage`、`ContentEmptyImage` |
| Modal、Message | `Modal`、`message`。用 `App.useApp()` 的 `modal` 和 `message` 继承当前主题 |
| Pagination、Checkbox、DatePicker、Switch | `Pagination`、`Checkbox.Group`、`DatePicker.RangePicker`、`Switch` 及各自的基础控件 |
| 品牌组件 | `PixelArrow`、[`PixelPageTitle`](#全局一级页面标题)、`PixelBar`、`HeroGridTile`；单元格可随悬停激活，也可由 `active` 控制 |

配合 `styles.css` 与 Bencher 主题，普通 `Modal` 的 `title` 使用 [H2](figma/nodes/ant-modal.json)（26px / 36px、700），标题下方留 8px。自定义标题可引用 `--ws-modal-title-font-size`、`--ws-modal-title-line-height`（倍数）和 `--ws-modal-title-font-weight`。确认框使用独立的 Dialog 字阶（16px / 24px、700）。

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

领题中心「进行中的题」可使用 [题卡领域图标](boards/ant-icon-domain.png)。14 个领域和 1 个备用图标保留 28 × 28 px 双色路径。用 56 × 56 px 底块居中承载，与标题组相隔 12 px。浅色主体和点缀为 #1F1F1F 和 #1769FF，深色为 #F2F6FC 和 #8BB4FF。领域键区分大小写，空值和未知领域均显示 file-pen-line。内容区宽度 ≤ 340 px 时，题卡应隐藏图标和底块并收回间距。保留标题与领域文字，装饰性图标无需传 label。[领域对照表](assets/icons/pixel-duotone/domain-icons.json)

```tsx
import { Icon, getDomainIconName } from "@bencher/design-system";
import { PixelDuotoneDomainCoinsIcon } from "@bencher/design-system/icons";
import "@bencher/design-system/styles.css";

<Icon name={getDomainIconName("finance")} />;
<PixelDuotoneDomainCoinsIcon label="金融" />;
```

Figma 和 React 共用 85 个用途名。[图标变量](tokens/icons.json) 保存 68 个图形映射和 85 个用途别名。可从 [用途主组件](components/ant-variables-tokens.json) 的实例引用追到 [图标主组件](components/ant-icon.json) 和对应的 SVG。业务代码可用 `role/…` 绑定用途，也可以用完整的 `lucide/<format>/<slug>` 精确选择图形。原稿各风格的覆盖范围不同，TypeScript 会补全实际存在的组合。旧名称与 Lucide 原名重叠时，简写优先保留旧语义。例如，`outlined/delete` 表示删除，`lucide/outlined/delete` 表示退格。

DS 图标继承文字色，双色图形保留原稿的透明度层级。Alert 启用 `showIcon` 后，普通状态使用 16 px 实心图标，带描述时使用 24 px 双色图标。原生 Ant 图标与组件内置图标通过公共 CSS 换图，继续使用原组件的事件、属性与 `twoToneColor`。样式按安装时验证的 Ant SVG 路径识别图标，浏览器需支持 CSS 路径、遮罩及 `:has()`。升级 Ant 图标版本后可重新构建并核对选择器。品牌专名及文件类型另有兼容映射。

[语义映射](assets/icons/roles.json) · [825 个旧名称的取值](assets/icons/aliases.json) · [图标来源](assets/icons/SOURCES.md)

#### 固定图标和动态名称

已知图形时，优先从 `@bencher/design-system/icons` 具名导入。线框、实心和双色版本示例分别为 `PlusIcon`、`HeartSolidIcon` 和 `HeartDuotoneIcon`。编辑器可提示已有名称，属性类型为 `NamedIconProps`。避免对整个命名空间做动态索引。

```tsx
import { Button } from "@bencher/design-system";
import { PlusIcon } from "@bencher/design-system/icons";

export const AddButton = () => <Button size="small" startIcon={<PlusIcon />}>新增</Button>;
```

已有 `<Icon name="…" />` 用法可直接保留。浏览器生产构建开启 ESM 代码分割时，语义用途对应的图形随动态入口同步加载。其余图标首次访问时按风格和首字符或来源分组加载，等待期间保留原尺寸。必须在首帧显示的固定图形请用具名导入。Node 服务端直接渲染完整图标。禁用分割的单文件构建会包含动态入口的整个图标库。公共样式中的 Ant 图标兼容规则仍独立生效。

`MarketingText` 仅渲染营销文字。展示五款 Pixel 的 Solid 和 Anchors 字形示例时再从包根导入 `GlyphInspector`。

#### 交付验收

- `npm test` 校验全部图标、别名、示例资源、图层和打包体积。单独测量可运行 `npm run test:budget`。[预算测试](test/bundle-budget.mjs) 从真实的 npm 包测量按钮、单图标、双图标、动态分包、单文件兼容、营销文字和字形样例，分开记录入口、gzip 和延迟资源。
- `npm run test:browser` 在浅深主题测量实际组件，并检查图标画板的 Inter 加载、标签位置、宽度和换行。可用 `CHROMIUM_EXECUTABLE_PATH` 指定 Chrome。
- 保留画板内的 Inter 字体和可编辑图标标签。若重新导出了转曲画板，运行 `node scripts/icon-board.mjs <同版可编辑文字导出.svg>`。参考文件须含 `data-figma-id` 和逐行 `tspan`。脚本按 Figma 标签框和原始断行恢复文字，找不到唯一对应关系会报错。无参数时只检查。画板限制 10 MiB，npm 压缩包限制 9 MiB。

### 圆角与卡片

[圆角变量](tokens/radius.json) 的八档刻度为 0、4、6、10、16、20、24 和 9999 px，依次对应 `--ws-radius-zero`、`-xs`、`-sm`、`--ws-radius`、`-lg`、`-xl`、`-xxl`、`-pill`。菜单、表格和代码标签等各自引用语义圆角。

大号默认形状按钮单独使用 `--ws-button-radius-lg`（12 px），通用 `--ws-radius-lg` 仍为 16 px。[中文按钮的 21 个变体](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/?node-id=841-135047) 使用同一公共组件 `Button`。大号按钮中的汉字和中文标点使用 Noto Sans SC Medium 500（16 / 24 px），绑定 `--bencher-Button-fontWeightLGChinese`。中小号保持 400（14 / 22 px）。英文和数字沿用 Inter 和 Geist Mono 的原字重。`Button` 自动处理纯文字、普通 `span` 和 Fragment 中的标签。自定义组件可在中文片段上使用 `.bencher-btn-cjk`。旧版 `.bencher-button-large-semibold-cjk` 与新版 `.bencher-button-large-medium-cjk` 共用字重变量。

带文字的 `Button` 将内描边计入两侧留白，开启图标槽时只增加图标和图文间距。中号「新建任务」带一个 16 px 图标时宽 110 px，大号「上一页」带一个 16 px 图标时宽 102 px。下表是关闭两侧图标后的尺寸。下表以 px 为单位。

| 尺寸 | 默认形状每侧间距 | 圆头每侧间距 | 默认形状「继续出题」宽度 | 英文 Button 宽度（默认 / 圆头） |
| --- | ---: | ---: | ---: | ---: |
| small | 7 | 12 | 70 | 58 / 68 |
| middle | 15 | 16 | 86 | 74 / 76 |
| large | 15 | 20 | 94 | 81 / 91 |

纯文字按钮默认关闭两个汉字间的自动空格，需要时可显式设置 `autoInsertSpace`。保留 `block`、自定义内边距及带图标按钮的布局。带文字按钮的拉丁字形使用与设计稿字宽匹配的本地 Inter（@fontsource-variable/inter 5.0.8，[许可](styles/fonts/inter/LICENSE-button)）。支持 CSS `calc-size()` 和 `round()` 的浏览器将文字框向上取整到像素，其他浏览器保留原生小数宽度。

从 DS 包导入 `Card`，保留 `Card.Meta`、`Card.Grid`、`actions` 和 `extra`。设置 `noPadding` 可去除正文内边距。可点击卡片使用 `hoverable` 启用悬停投影。[卡片变量与双层投影](tokens/card.json) 随主题切换。

| 尺寸 | 单张卡片的预留空间 | 圆角 | 内边距 | 页头高度 / 字号 |
| --- | --- | --- | --- | --- |
| small | 宽 < 320 或高 < 160，另含内嵌卡和密集项 | 16 px | 12 px | 44 / 14 px |
| medium | 两维至少 320 × 160，且未达到大档 | 20 px | 24 px | 56 / 16 px |
| large | 两维至少 640 × 360 | 24 px | 32 px | 68 / 18 px |

```tsx
import { Card, cardSize, cardGroupSize } from "@bencher/design-system";

const size = cardSize({ width: 720, height: 400 });
const group = cardGroupSize([{ width: 440, height: 240 }, { width: 300, height: 240 }]);
const detail = <Card size={size} title="复核说明"><Card.Meta description="Review" /></Card>;
const item = <Card size={group} noPadding>列表项</Card>;
```

未测得的维度按 medium 判断，同用途的重复卡片按最小档统一。内嵌卡默认 small。选择尺寸时使用布局预留空间，避免通过渲染后内容高度反复切换档位。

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

### 内容为空

[查看 Figma 尺寸与使用规则](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=766-121554) · [透明静态 SVG](styles/empty/content-empty.svg)

内容请求成功且结果为空时使用。首次进入时可写「暂无项目」，筛选后可写「未找到符合条件的项目」。加载中、加载失败或没有权限时使用对应状态。按无内容的区域选档，整页中的一张空卡片仍用 `card`。

| Size | 宽 × 高 | 适用范围 |
| --- | --- | --- |
| `page` | 268 × 200 px | 整页无内容，且视口宽度至少 768 px |
| `panel` | 201 × 150 px | 表格、抽屉、弹窗，或视口宽度不足 768 px 的整页 |
| `card` | 134 × 100 px | 单张卡片或独立区块无内容 |

三档共用一份 SVG，尺寸含透明留白。插图与文案整体居中，相距 8 px。预留文案、按钮和间距后，剩余宽度或高度不足就逐档缩小。最小档仍放不下时只显示文案。

在 React 页面中，先引入公共样式。组件默认使用全页档，窄屏自动降为面板档。空间受限时，传入扣除文案、按钮和间距后的可用宽高 `available`，组件会继续降档或隐藏图片区。

```tsx
import { Empty, ContentEmptyImage } from "@bencher/design-system";
import "@bencher/design-system/styles.css";

export function EmptyPanel({ width, height }: { width: number; height: number }) {
  return <Empty image={<ContentEmptyImage size="panel" available={{ width, height }} />} description="暂无项目" />;
}
```

自定义布局可调用 `contentEmptyImageSize(size, available, viewportWidth)` 获取档位或 `null`。尺寸可从 `contentEmptyImageSizes.panel.width` 和 `--ws-empty-content-empty-panel-width` 等变量读取。原有 `Empty` 默认插图不变。

也可在 Vite 项目中按需导入原始 SVG，以下为面板用法。状态文案由业务页面提供，插图使用空 `alt` 避免读屏重复。

```tsx
import emptyUrl from "@bencher/design-system/empty/content-empty.svg?url";

export function EmptyProjects() {
  return (
    <div style={{ display: "grid", placeItems: "center", gap: 8 }}>
      <img src={emptyUrl} width={201} height={150} alt="" />
      <span>暂无项目</span>
    </div>
  );
}
```

### 全局加载插图

[在 Figma 查看静态组件和选档规则](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=527-40923)。先判断哪个区域需要等待，再选择尺寸。宽高包含透明留白，所有尺寸共用同一份 [Bencher 动画](styles/loading/bencher-loading.svg)。

| 尺寸 | 宽 × 高 | 适用范围 |
| --- | --- | --- |
| `page` | 268 × 200 px | 整页等待，视口宽度至少 768 px |
| `panel` | 201 × 150 px | 主内容区、抽屉或弹窗单独等待，或视口宽度不足 768 px 时的整页等待 |
| `card` | 134 × 100 px | 只有一张卡片或独立区块等待，其余内容仍可操作 |

插图与文案整体居中。先为文案和 8 px 间距预留高度，剩余宽高不足时逐档缩小。卡片档仍放不下、按钮或行内加载时使用 `Spin`。内容就绪后立即移除加载状态。

#### Web 接入

在 Vite 中通过独立的资源路径按需导入。以下示例用于全页加载，面板和卡片只需替换图片尺寸。

```tsx
import loadingUrl from "@bencher/design-system/loading/bencher-loading.svg?url";

export function PageLoading() {
  return (
    <div role="status" className="page-loading">
      <img src={loadingUrl} width={268} height={200} alt="" />
      <span>正在加载…</span>
    </div>
  );
}
```

```css
.page-loading {
  display: flex;
  min-height: 100vh;
  min-height: 100dvh;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  line-height: 22px;
}
.page-loading img { width: 268px; max-width: 100%; height: auto; }
@media (width < 768px) { .page-loading img { width: 201px; } }
```

Next.js 等项目也可把所选 SVG 复制到应用的 `public/` 目录，用部署路径作为 `<img src>`。保留文件中的样式、图层 ID 和 `shape-rendering`，无需播放器。使用独立图片可避免不同实例的动画选择器相互影响。

默认动画每 2.4 秒循环一次。屏幕箭头从左下角向右上角逐格点亮，整页档每格 8 × 8 px，三颗四芒星各上移 4 px 后回位。系统开启“减少动态效果”时自动显示静态图，无需再请求另一份文件。

| 按需选择一份文件 | 原始字节 | gzip 参考字节 |
| --- | ---: | ---: |
| [默认动画](styles/loading/bencher-loading.svg) | 16,005 | 3,478 |
| [强制静态](styles/loading/bencher-loading-static.svg) | 8,785 | 2,187 |
| [供应商门户无标识动画](styles/loading/terminal.svg) | 10,536 | 2,526 |
| [供应商门户无标识静态](styles/loading/terminal-static.svg) | 8,434 | 2,037 |

gzip 数值按 Node.js 默认压缩设置测得，实际传输体积取决于服务端配置。四份文件均可通过 `@bencher/design-system/loading/<文件名>` 引用。

### 已有页面迁移

把 WorkSpace 外层 `ConfigProvider` 接到 DS 主题后，直接从 `antd` 导入的已有组件也会继承该配置。管理布局的内层 `ConfigProvider` 及页面 CSS 仍可覆盖它。例如，要让管理页小按钮跟随 DS 的高度，需一并检查外层和内层的 `token.controlHeightSM`、`components.Button.controlHeightSM` 以及显式的 CSS 高度。

### 同步设计改动

公共 CSS 和主题在构建时读取同一份 Figma 快照。常规控件高度取自 [Seed](tokens/ant-v6/seed.json) 的 `controlHeight`，小号和大号取自 [Map](tokens/ant-v6/map.json) 的 `controlHeightSM/LG`；各组件的专属参数来自 [Components](tokens/ant-v6/components.json)。浮层阴影取自 [Modal 默认图层](components/ant-modal.json) 的叠加阴影。

同步快照后运行 `npm ci` 和 `npm test`，将有差异的 `styles/tokens.css` 与 `dist/` 一起提交。Git 包自带 ESM 和类型声明。只在业务 CSS 中覆写变量会影响引用该变量的元素；需要同时调整现有 AntD 组件时，更新源 token 并重新构建，或在消费端显式覆盖主题。

## 设计资源索引

共 29 页，记录 250,973 个节点，其中 22,526 个节点自身隐藏，另有 121,662 个节点因祖先隐藏而不可见。137 个组件集含 2,895 个变体，另有 5,386 个独立组件，共 8,281 个变体或独立组件。全库共 39,257 个文字层，其中 11,649 个包含 Geist Mono 片段。总览、阴影、间距、圆角和题卡图标示例使用 PNG。题卡图标源文件和其他主要画板使用 SVG。组件目录的 `style` 索引指向同一文件的样式表。

每页的 `nodeSnapshot` 指向 [完整图层清单](figma/nodes/)。清单按 Figma 原顺序记录每个节点的 ID、父节点和本层 `visible`，包括隐藏实例的子层。实例保留组件引用和可配置属性，文字和图形保留对应的样式记录。位图填充的原图按 Figma 图像哈希保存在 [位图目录](assets/images/)。祖先隐藏时，子层自身仍可标记为可见。组件目录中的 `defaultLayer` 供快速查看；按任意变体 ID 在对应的 `nodeSnapshot` 中沿 `parent` 查找即可得到该变体的子树。交互控件的内部图层通过原生控件的状态、插槽和属性使用，例如 `Form.Item` 的帮助文字、`Table` 的展开行和按钮的两个图标。

下面的命令会列出禁用实心按钮的直接子层和可见性开关。

```sh
jq '.layers[] | select(.parent == "2:49714") | {id, name, visible, propertyReferences}' figma/nodes/ant-button.json
```

组件的实际变体与 Figma 变量说明表有出入时，交付值取对应变体里的图层尺寸。原始说明表保存在 `tokens/ant-v6`。例如小号纯图标按钮的默认图标是 14 px，按钮点击区域是 24 × 24 px，小号正文字号仍为 12 px。带文字按钮的左右图标按小、中、大依次为 14、16、16 px，纯图标按钮依次为 14、16、18 px。默认、悬停、按下和禁用时图标尺寸保持一致。生成器会检查隐藏槽位、实际宽高和图标 Size 属性，发现状态间的尺寸差异时会报出 Figma 节点 ID。

运行 `npm test` 会比较浅色和深色主题的公开值，编译消费方类型，并核对图层、图标变量与用途主组件之间的引用。运行 `npm run test:browser` 会打包实际交付物，在独立消费项目中编译 TypeScript，检查实际加载的中英文、数字及五种营销字体、日历面板与十个字形样张、Card 三档尺寸和交互，测量所有 Button 变体和其他组件的代表性尺寸，验证左右图标的显示、隐藏和替换。可使用 `npx playwright-core install chromium` 安装 Chromium，或通过 `CHROMIUM_EXECUTABLE_PATH` 指定本地 Chrome 的可执行文件。

同步图层时，在 Figma MCP 中运行 [逐页读取函数](scripts/figma-page-layers.js)。用[独立盘点函数](scripts/figma-layer-inventory.js)统计节点数、自身隐藏数以及先序遍历的 ID、父 ID、可见性指纹。将清单 `[{id,count,hidden,h}, ...]` 保存为 `inventory.json`，分段结果按 `2_7-0.json`（页 ID 与起始序号）命名，然后运行 `node scripts/import-page-layers.mjs <目录>` 和 `npm test`。导入时从原始分段解析节点、文字样式和实例替换引用，生成每页的 `source.sha256`。测试从仓库快照独立重算，并核对父子关系、隐藏状态、样式引用与组件键。更新原稿后需要重新导出全量数据。

| Figma 页面 | 离线画板 | 组件定义 |
| --- | --- | --- |
| [01 · 设计系统 Bencher Design](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=0-1) | [SVG](boards/bencher-design.svg) | — |
| [02 · 品牌组件 Brand components](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-2) | [SVG](boards/brand-components.svg) | [4 组](components/brand-components.json) |
| [03 · 字阶 Typography](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-10) | [SVG](boards/ant-typography.svg) | [7 组](components/ant-typography.json) |
| [04 · 阴影 Shadow](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=148-774) | [PNG](boards/shadow.png) | — |
| [05 · 间距 Spacing](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=162-760) | [PNG](boards/spacing.png) | — |
| [06 · 圆角 Radius](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=228-761) | [PNG](boards/radius.png) | — |
| [07 · 组件总览 Components overview](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-4) | [PNG](boards/ant-components-overview.png) | [1 组](components/ant-components-overview.json) |
| [08 · 变量与设计令牌 Variables & tokens](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-5) | [SVG](boards/ant-variables-tokens.svg) | [85 组](components/ant-variables-tokens.json) |
| [09 · 布局 Layout](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-6) | [SVG](boards/ant-layout.svg) | [26 组](components/ant-layout.json) |
| [10 · 栅格 Grid](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=33-2117) | [SVG](boards/ant-grid.svg) | — |
| [11 · 按钮 Button](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-7) | [SVG](boards/ant-button.svg) | [6 组](components/ant-button.json) |
| [12 · 输入框 Input](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-8) | [SVG](boards/ant-input.svg) | [14 组](components/ant-input.json) |
| [13 · 表格 Table](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-9) | [SVG](boards/ant-table.svg) | [15 组](components/ant-table.json) |
| [14 · 菜单 Menu](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-11) | [SVG](boards/ant-menu.svg) | [20 组](components/ant-menu.json) |
| [15 · 表单 Form](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-12) | [SVG](boards/ant-form.svg) | [7 组](components/ant-form.json) |
| [16 · 色彩 Colors](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75718) | [SVG](boards/ant-colors.svg) | — |
| [17 · 标签页 Tabs](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75719) | [SVG](boards/ant-tabs.svg) | [4 组](components/ant-tabs.json) |
| [18 · 选择器 Select](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75720) | [SVG](boards/ant-select.svg) | [10 组](components/ant-select.json) |
| [19 · 卡片 Card](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75721) | [SVG](boards/ant-card.svg) | [11 组](components/ant-card.json) |
| [20 · 标签 Tag](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75722) | [SVG](boards/ant-tag.svg) | [2 组](components/ant-tag.json) |
| [21 · 弹窗 Modal](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75723) | [SVG](boards/ant-modal.svg) | [18 组](components/ant-modal.json) |
| [22 · 警告提示 Alert](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75724) | [SVG](boards/ant-alert.svg) | [5 组](components/ant-alert.json) |
| [23 · 图标 Icon](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75725) | [SVG](boards/ant-icon.svg) · [尺寸示例](boards/ant-icon-sizes.svg) · [箭头](boards/chevron.svg) · [题卡领域](boards/ant-icon-domain.png) | [5,258 组](components/ant-icon.json) · [图标索引](assets/icons/index.json) |
| [24 · 分页 Pagination](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75726) | [SVG](boards/ant-pagination.svg) | [4 组](components/ant-pagination.json) |
| [25 · 复选框 Checkbox](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75727) | [SVG](boards/ant-checkbox.svg) | [2 组](components/ant-checkbox.json) |
| [26 · 日期选择器 DatePicker](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75728) | [SVG](boards/ant-datepicker.svg) | [10 组](components/ant-datepicker.json) |
| [27 · 开关 Switch](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75729) | [SVG](boards/ant-switch.svg) | [6 组](components/ant-switch.json) |
| [28 · 全局提示 Message](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75730) | [SVG](boards/ant-message.svg) | [1 组](components/ant-message.json) |
| [29 · 空状态 Empty](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher---Sub-Systems_Design-System?node-id=2-75731) | [SVG](boards/ant-empty.svg) | [5 组](components/ant-empty.json) |
