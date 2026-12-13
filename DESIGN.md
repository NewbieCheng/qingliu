# DESIGN.md · 清流设计系统（唯一事实源）

> 方向：墨绿纸面大胆版 —— 账本纸底色、深松绿墨、铜色标线、纸面卡片。
> 令牌实现：`frontend/src/shared/styles/tokens.css`；全局收敛层：`redesign.css`（后置导入）。
> 改造计划与验收标准见 [docs/13-UI升级改造计划.md](docs/13-UI升级改造计划.md)。

## 色彩（既有令牌，不另立体系）

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--ql-paper` | `#eef1eb` | 页面底色（账本纸） |
| `--ql-ink` | `#1b2421` | 主文字 |
| `--ql-forest` / `--ql-forest-deep` | `#1e4a40` / `#153f37` | 主操作、侧栏、标题强调 |
| `--ql-copper` | `#9b6a43` | 标线、激活 indicator、焦点辅助 |
| `--ql-alert` / `--ql-warning` | `#b4452f` / `#b07a2a` | 危险 / 高成本操作 |
| `--ql-line` | `#d5dbd2` | 边框与分区线 |
| `--ql-surface` / `--ql-surface-2` | `#fbfcf8` / `#f4f6f0` | 卡片面 / 次级面 |

红线：铜色只用在标线与关键状态；渐变只允许侧栏与登录封面（深绿系）；禁止紫蓝渐变与满屏投影。

## 字体与字号阶梯

基座系统字体（PingFang SC / Microsoft YaHei）；标题用衬线（Noto Serif SC / Songti SC）做底稿页眉气质。
只允许六档：`--fs-caption 12 / --fs-sm 13 / --fs-base 14 / --fs-md 16 / --fs-lg 20 / --fs-xl 26`。
禁止再写 11 / 11.5 / 12.5 / 13.5px 等裸字号。数字用 `font-variant-numeric: tabular-nums`。

## 间距（4px 基线网格，唯一阶梯）

`--space-1..12` = 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48。
统一约定：页面边距桌面 24px、移动 16px（`--page-gutter`）；区块间距 24（`--section-gap`）；
卡片内边距 24（移动 16）；工具栏元素距 12；表单字段距 16；标签-输入距 8。
禁止裸写 18px / 14px / 10px 混搭 padding（存量 legacy 逐步收敛，不再新增）。

## 形状与阴影

圆角三档：`--r-sm 8 / --r-md 12 / --r-lg 16`，登录纸面与弹层可用 `--r-xl 22`，徽章用 `--r-full`。
阴影三档令牌 `--shadow-sm/md/lg`（纸压桌面的柔和投影）；Operate 界面以边框分层为主、阴影为辅。
层级：`--z-sticky 20 < --z-popover 40 < --z-modal 60 < --z-toast 80`。

## 按钮矩阵（全站唯一规格，实现 = shared/ui/Button.jsx）

| variant | 语义 | 视觉 |
| --- | --- | --- |
| `primary` | 主操作（一屏一个） | 墨绿实底白字 + sm 阴影 |
| `outline` | 普通次要 | 白底、`--ql-line` 边、墨绿字 |
| `warning` | 花钱/高成本（AI、重新解析） | 琥珀描边浅底 |
| `danger` | 破坏性（删除） | 红描边白底 |
| `ghost` | 图标/弱操作 | 无边框，悬停 surface-2 |

尺寸：`sm` 28px（表格行内）/ `md` 36px（默认）/ `lg` 48px（登录级）/ `icon` 36×36。
五态：hover 微浮+阴影、active 下压 1px、focus-visible 墨绿双环（`--focus-ring`）、disabled 降透明，
破坏性操作必先二次确认。存量类名（`.primary`/`.btn-outline*`/`.btn-chip`）由 `redesign.css` 同规格垫片。

## 组件与依赖范式

- 无头原语：Radix（Dialog/Tooltip/Select/Tabs/Switch/DropdownMenu），行为与无障碍托管，视觉走本仓令牌；新弹层优先 `shared/ui/Dialog.jsx`，存量 `Modal` 不强迁。
- 变体：CVA（`class-variance-authority`）+ `cn()`（clsx + tailwind-merge），shadcn/ui 范式复制进本仓，不引整包 UI 框架（禁 Ant/MUI）、不做 Tailwind 全量迁移。
- 图标：lucide-react 为通用图标源；`shared/ui/icons.jsx` 保留品牌/定制图标。
- 动效：motion 仅用于入场与状态过渡（≤240ms），`prefers-reduced-motion` 全停；CSS `ql-rise/ql-pop` 为默认。
- 输入控件：40px 高（登录页 48px）、12px 圆角、聚焦 `--focus-ring`。

## 模式与禁忌

本产品是 Operate（内部核对工具）：扫读快、不出错优先于表现力。
禁营销页式大标题轰炸、禁所有卡片同阴影同圆角的模板排布（以层级决定圆角/阴影）、
禁无因果的装饰动效、禁一屏多个 primary、禁删空态引导（空态是邀请动作，不是留白）。
