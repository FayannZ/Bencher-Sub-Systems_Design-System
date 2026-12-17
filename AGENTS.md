# Bencher DS · Card 尺寸选择

仅在设计、生成或调整 Card / Card Inner 时应用本规则。输出视觉规格 `small`、`medium` 或 `large`，并说明决定档位的条件。

[Figma 选档矩阵与临界值](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=294-2070) · [实寸案例](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=296-2070) · [组件配对表](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=252-2345)

## 判定顺序

1. **先看用途。** Card Inner（内嵌卡片）或明确要求紧凑排布的密集列表项直接用 `small`。普通列表、统计卡、详情区继续查表。单凭“重要”或“详情”不能升档。
2. **测量预留空间。** W 和 H 是当前布局分配给单张卡片的外框宽高，单位为设计像素或 CSS px。包含内边距和描边，排除投影、外边距、栏距。保留小数。不要用视口宽度、父容器总宽或面积代替。
3. **普通卡片取宽高两档中较小的一档。** 两个维度同时达到门槛才升级，等于门槛算新档。见下表。
4. **同组统一。** 对同一布局中同用途、同排版的重复卡片，取各自判定结果的最小档。仅在布局断点、可用空间或用途发生变化时重新判断。不要因单卡换行、加载、悬停、展开而换档。
5. **一次定档。** 高度随内容变化时优先使用预留高度。没有预留高度时，按标准档和典型内容测量一次。无法测量的维度暂按中档，仍由另一维限制上限。不要把换档后的高度循环代入。

| 高度 H \ 宽度 W | W < 320 | 320 ≤ W < 640 | W ≥ 640 |
| --- | --- | --- | --- |
| H < 160 | small | small | small |
| 160 ≤ H < 360 | small | medium | medium |
| H ≥ 360 | small | medium | large |

## 可执行参考逻辑

```js
// W、H 是已预留或按上文测得的尺寸。未测得时可省略。
function cardSize({ W, H, inner = false, dense = false }) {
  if (inner || dense) return "small";
  const rank = (v, m, l) =>
    !Number.isFinite(v) || v <= 0 ? 1 : v < m ? 0 : v < l ? 1 : 2;
  const order = ["small", "medium", "large"];
  return order[Math.min(rank(W, 320, 640), rank(H, 160, 360))];
}

// 仅传入同一布局中同用途的非空卡片组。
function groupSize(cards) {
  const sizes = cards.map(cardSize);
  return ["small", "medium", "large"].find(size => sizes.includes(size));
}
```

## 应用视觉规格

| 视觉档位 | 圆角 | 正文内边距 | 标题栏高 / 字号 | 默认投影 | 可点击卡片悬停投影 |
| --- | --- | --- | --- | --- | --- |
| small | 16 px | 12 px | 44 / 14 px | `Card/sm/default` | `Card/sm/hover` |
| medium | 20 px | 24 px | 56 / 16 px | `Card/md/default` | `Card/md/hover` |
| large | 24 px | 32 px | 68 / 18 px | `Card/lg/default` | `Card/lg/hover` |

- 使用 Bencher · Card 的主题变量及[双层投影规范](https://www.figma.com/design/j8tBL2I8uq6VtvJNzcNqcl/Bencher-DS?node-id=252-7912)。描边、悬停和明暗模式都不改变档位。只有可点击卡片使用悬停投影。
- 表中为默认正文留白和不含 Tabs 的标题栏。显式开启 No Padding 时正文留白为 0，保留所选档位的圆角和投影。
- Figma 选档矩阵与案例画板仅供观察。搭建界面时使用正式 Card 组件，保留现有 React 导入、类型和 Card.Meta 等调用方式。视觉档位名不保证是当前包合法的 `size` 属性值。以安装版本的类型定义为准，未支持的视觉档位使用现有主题或样式扩展点，禁止强制类型转换或假造 API。

## 验收样例

| 外框 W × H（px） | 场景 | 预期档位 |
| --- | --- | --- |
| 288 × 120 / 448 × 240 / 688 × 384 | 常规统计、概览、详情 | small / medium / large |
| 319 × 160 / 320 × 159 / 320 × 160 | 第一档临界点 | small / small / medium |
| 639 × 360 / 640 × 359 / 640 × 360 | 第二档临界点 | medium / medium / large |
| 800 × 120 / 800 × 240 | 宽横条，高度限制档位 | small / medium |
| 280 × 480 / 344 × 480 | 窄高卡，宽度限制档位 | small / medium |
| 480 × 240 | 独立卡 / Card Inner / 密集列表项 | medium / small / small |
| 448 × 240 和 448 × 152 | 同一布局的同用途重复卡片 | 整组 small |
| 800 × 未知 / 280 × 未知 | 无法取得预留或测量高度 | medium / small |
