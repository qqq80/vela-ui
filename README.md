# Vela UI

**Copy the source. Keep the tokens.**

框架无关、令牌驱动、源码可拷的动效 UI 组件库。组件只有一份纯 CSS + 少量渐进增强脚本，外面套一层薄的 React / Vue 3 / Svelte 5 封装，也可以完全不用框架、直接写 HTML；所有时长、缓动、位移、模糊、缩放只从 `tokens.css` 取值。

[![ci](https://github.com/qqq80/vela-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/qqq80/vela-ui/actions/workflows/ci.yml)
![components](https://img.shields.io/badge/components-88%20%2F%205%20categories-c8f751)
![wrappers](https://img.shields.io/badge/wrappers-React%20%C2%B7%20Vue%203%20%C2%B7%20Svelte%205-c8f751)
![deps](https://img.shields.io/badge/runtime%20deps-0-c8f751)
![license](https://img.shields.io/badge/license-MIT-c8f751)

![Vela UI 首页（深色）](docs/screenshots/home-dark.png)

## 为什么是另一个组件库

同类项目各占一角：Uiverse 有量没体系，Transitions.dev 有动效体系没组件，React Bits 绑定 React，Magic UI 绑定 shadcn + Tailwind，Aceternity 视觉强但授权封闭。Vela 选了这四个之外的位置：

| 维度 | 常见做法 | Vela 的做法 |
|---|---|---|
| 卸载成本 | lock-in 到运行时包 | **复制源码**，一个组件 = 1 个 CSS（+ 可选零依赖 JS 核心）+ 薄封装，随便改 |
| 动效风格 | 每个组件各写各的 `300ms ease` | **只认令牌**：`--v-dur-3`、`--v-ease-spring`… 改一处，全站跟着变 |
| 框架绑定 | React only、Vue only 或纯 CSS only | **框架无关内核**：CSS + `data-*` 属性驱动，React / Vue 3 / Svelte 5 只是薄壳，同一套类名与行为 |
| 无障碍 | 事后补 | `prefers-reduced-motion` **由令牌层兜底**，每个组件再加显式守卫；门禁强制 React / Vue / Svelte 三端 `aria-*` / `role` 语义一致 |
| 质量 | 靠人工 review | **CI 门禁 + 真实验证**：裸时长、缺守卫、超体积直接挂；Vue/Svelte 在 Chromium 里真点一遍；282 张视觉基线防回归（88 组件 + 6 blocks）；`check:taste` 管反模式与文档漂移 |
| 设计语言 | 只有令牌数值 | **[`DESIGN.md`](./DESIGN.md) 可查**：气质、颜色角色、交互四态、动效决策表、反模式；站点 `/design.html` 由它直接渲染，能自动化的部分由门禁强制 |

## 参考与同类项目

这些项目把「组件源码可复制」这条路走通了，Vela 的设计理念有借鉴，**代码全部原创重写**（详见[许可](#许可)）。都可以直接打开体验页对比效果：

| 项目 | 源码地址 | 体验网页 | 特点 |
|---|---|---|---|
| **Uiverse** | [uiverse-io/galaxy](https://github.com/uiverse-io/galaxy) | [uiverse.io](https://uiverse.io) | 社区驱动的最大 UI 片段库，3000+ 个 HTML / CSS / Tailwind / React 小部件；量大、风格杂，没有统一令牌与质量门禁 |
| **Transitions.dev** | [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | [transitions.dev](https://transitions.dev) | 18 段可交互 CSS 过渡，`t-*` 命名空间 + 语义变量 + `prefers-reduced-motion` 守卫，支持 CLI 与 Agent Skill；有动效体系但只有过渡、没有组件 |
| **React Bits** | [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits) | [reactbits.dev](https://reactbits.dev) | 100+ 个 React 动效组件，每个组件提供 JS/TS × CSS/Tailwind 四种变体；绑定 React，许可为 MIT + Commons Clause |
| **Magic UI** | [magicuidesign/magicui](https://github.com/magicuidesign/magicui) | [magicui.design](https://magicui.design) | 面向设计工程师的动画组件与效果，shadcn 风格分发；绑定 React + Tailwind + Motion，MIT |
| **Aceternity UI** | [github.com/aceternity](https://github.com/aceternity)（组件本体闭源） | [ui.aceternity.com](https://ui.aceternity.com) | 视觉冲击力强的 React + Tailwind 组件与整页 blocks；免费目录 + All-Access 付费，授权封闭 |

更多同领域、也值得一看的项目：

| 项目 | 源码地址 | 体验网页 | 特点 |
|---|---|---|---|
| **Motion Primitives** | [ibelick/motion-primitives](https://github.com/ibelick/motion-primitives) | [motion-primitives.com](https://motion-primitives.com) | 基于 Motion 的 React 动画组件与交互原语，偏产品界面细节，MIT |
| **Animata** | [codse/animata](https://github.com/codse/animata) | [animata.design](https://animata.design) | 167 个组件 / 效果 / 区块，支持 shadcn registry 安装；React + Tailwind，MIT |

## 快速开始

```bash
# 复制组件到 src/components/vela/<name>/（React，默认）
npx @vela-ui/cli add toggle-switch

# 换成 Vue 3 / Svelte 5 封装
npx @vela-ui/cli add toggle-switch --framework vue
npx @vela-ui/cli add toggle-switch --framework svelte

# 一次拿全部，只要 CSS（不要任何封装）
npx @vela-ui/cli add --all --css-only

# 安装场景区块（连它用到的组件一起装齐）
npx @vela-ui/cli add --block pricing-card

# 兼容 shadcn registry 协议，不用我们的 CLI 也行
npx shadcn@latest add https://qqq80.github.io/vela-ui/r/toggle-switch.json
```

> **发布前可用方式**：`@vela-ui/cli` 尚未上架 npm，发布前请克隆仓库后直接运行零依赖 CLI：
> `node packages/cli/bin/vela.mjs add toggle-switch`（或 `./packages/cli/bin/vela.mjs add toggle-switch`）。
> `apps/docs/r/*.json` 已按 shadcn registry 协议生成，随 GitHub Pages 部署后可用。

全局引入一次令牌：

```css
@import './vela/vela-tokens.css';
```

### 设计语言（DESIGN.md）

令牌说「用哪个值」，[`DESIGN.md`](./DESIGN.md) 说「为什么、什么时候、不许做什么」：气质、颜色角色、字体纪律、表面层级、交互四态、构图、动效决策表与反模式清单。线上版在 [`/design.html`](https://qqq80.github.io/vela-ui/design.html)，由根目录的 `DESIGN.md` 直接渲染（改文档即改页面）；`llms.txt` 同样收录。其中可自动化的部分——悬停 / 按压 / 焦点三态、`transition` 禁用 `linear`、reduced-motion 守卫、裸时长与裸曲线——由 `npm run check` 强制；反模式清单里能机器判定的条目与文档漂移由 `npm run check:taste` 核对。

### 主题预设（正交覆盖）

默认即 `electrolime × theme × signature`，与 `tokens.json` 完全一致。想换气质只需追加所选预设（按此顺序引入），并在 `<html>` 上声明属性：

```bash
node packages/cli/bin/vela.mjs preset --list
node packages/cli/bin/vela.mjs init --preset paper-ink --accent ocean --motion crisp
```

```css
@import './vela/vela-tokens.css';
@import './vela/presets/colors/paper-ink.css';
@import './vela/presets/accents/ocean.css';
@import './vela/presets/motion/crisp.css';
```

```html
<html data-preset="paper-ink" data-accent="ocean" data-motion-preset="crisp">
```

- 在线画廊：[presets.html](https://qqq80.github.io/vela-ui/presets.html) —— 点选 3 × 7 × 3 组合实时预览色板、强调色与动效节奏，一键复制接入代码与 CLI 命令
- 颜色预设：`electrolime` / `paper-ink` / `noir-neon`
- 强调色预设：`theme`（默认，跟随颜色预设）/ `lime` / `ocean` / `rose` / `amber` / `violet` / `teal` —— 只覆盖 `--v-accent`、`--v-accent-ink`、`--v-accent-2`，可叠加到任意颜色预设上
- 动效预设：`signature` / `crisp` / `ceremonial`

三者正交自由组合。每套均过 WCAG AA 对比度门禁（强调色另校验 `accent-ink/accent ≥ 4.5:1` 与 `accent-2` 在三套主题明暗底上的 `≥ 3:1`），reduced-motion 始终优先。设计工具可导入 `r/figma-variables.json`（由 `tokens.flat.json` 派生）。

### MCP server（给编码代理）

`packages/mcp/` 提供零依赖的 stdio MCP server，把 88 个组件、6 个 blocks、预设与令牌暴露成 6 个工具：`search_components` / `get_component` / `list_blocks` / `get_block` / `list_presets` / `get_tokens`。任何支持 stdio MCP 的客户端（Antigravity、Claude Code、Cursor…）都能直接检索与取源码：

```json
{
  "mcpServers": {
    "vela-ui": { "command": "node", "args": ["<repo>/packages/mcp/bin/vela-mcp.mjs"] }
  }
}
```

`npm run test:mcp` 跑协议冒烟（initialize / tools/list / 6 个工具 / 错误分支）。

### 场景区块（Blocks）

区块只做组合：把现有组件装配成可直接粘走的整页版块，**不改 `registry/` 任何文件**，组件计数仍是 88。每个区块只多一份布局 CSS、一份可选的渐进增强脚本和一段 HTML 片段，全部走 `--v-*` 令牌并自带 reduced-motion 守卫。

```bash
node packages/cli/bin/vela.mjs add --block pricing-card            # 区块 + 5 个依赖组件
node packages/cli/bin/vela.mjs add --block pricing-card --framework vue
```

```css
/* 引入顺序：tokens → 组件 CSS → 区块 CSS */
@import './vela/vela-tokens.css';
@import './vela/glow-card/glow-card.css'; /* …meta.uses 里的组件 */
@import './vela/blocks/pricing-card/pricing-card.css';
```

```html
<!-- 把 block.html 的 <section> 片段粘进页面，再在底部加载可选脚本 -->
<script src="./vela/blocks/pricing-card/pricing-card.js"></script>
```

已有 6 个：`pricing-card`（定价卡，组合 glow-card · gradient-text · toggle-switch · ripple-button · tooltip）、`settings-panel`（应用设置面板，组合 tabs-slide · toggle-switch · segmented-control · input-feedback · modal-scale · toast-stack）、`notification-center`（通知中心，组合 popover · check-draw · banner · toast-stack）、`auth-screen`（登录 / 验证码，组合 glass-card · shimmer-text · input-feedback · pin-input · ripple-button）、`metrics-hero`（数据看板 Hero，组合 aurora-bg · count-up · digit-roll · spotlight-card · marquee）、`media-gallery`（媒体画廊，组合 lightbox · context-menu · tilt-card · stack-cards · copy-button）。每个区块有独立门禁 `npm run check:blocks`（详见下文），文档站在 `blocks.html` 画廊与 `blocks/<name>.html` 详情页，registry item 为 `r/blocks/<name>.json`（`type: "registry:block"`，`registryDependencies` 指向各组件）。

React / Vue 3 / Svelte 5 中使用（三个封装行为一致，共用同一份 CSS）：

```jsx
// React
import ToggleSwitch from './vela/toggle-switch/toggle-switch.jsx';
<ToggleSwitch label="无损解码" defaultChecked />;
```

```vue
<!-- Vue 3 <script setup> -->
<script setup>
import { ref } from 'vue';
import ToggleSwitch from './vela/toggle-switch/toggle-switch.vue';
const lossless = ref(true);
</script>
<ToggleSwitch v-model:checked="lossless" label="无损解码" />
```

```svelte
<!-- Svelte 5 (runes) -->
<script>
  import ToggleSwitch from './vela/toggle-switch/toggle-switch.svelte';
  let lossless = $state(true);
</script>
<ToggleSwitch label="无损解码" checked={lossless} onchange={(next) => (lossless = next)} />
```

纯 HTML 中使用（不需要任何 JS 框架）：

```html
<label class="v-toggle">
  <input type="checkbox" role="switch" checked />
  <span class="v-toggle__track"><span class="v-toggle__knob"></span></span>
  <span class="v-toggle__label">无损解码</span>
</label>
```

## 组件目录（88 个 / 5 类）

| 类别 | 组件 | 一句话 |
|---|---|---|
| **micro** 微交互 | `toggle-switch` | 按压时滑块被拉长，松手弹性归位 |
| | `check-draw` | SVG 路径逐帧描出对勾，方框同时弹一下 |
| | `input-feedback` | 校验失败立方贝塞尔抖动，成功转绿 + 对勾弹入 |
| | `tabs-slide` | 胶囊指示条随选中标签滑动并改变宽度 |
| | `theme-toggle` | 日/月图标旋转切换明暗，`role="switch"` 语义 |
| | `ripple-button` | 从点击落点扩散水波纹，支持 solid / ghost |
| | `magnetic-button` | 指针靠近时按钮被磁吸偏移，离开时弹性归位 |
| | `copy-button` | 点击复制后描边转对勾、`aria-live` 播报，1.8s 回落 |
| | `like-button` | 爱心弹起 + 光环扩散，`aria-pressed` 表达状态 |
| | `rating-stars` | 五颗星悬停预览、方向键评分，radiogroup 语义 |
| | `segmented-control` | 分段单选，胶囊滑块跟随，方向键切换 |
| | `pin-input` | 验证码逐格输入、自动跳格、支持整串粘贴 |
| | `file-drop` | 虚线上传区，拖入时点亮放大，松手即列出文件与体积 |
| | `shimmer-button` | 强调色流光循环扫过胶囊按钮，悬停加速 |
| | `dock` | 程序坞：悬停放大相邻跟随，tooltip 从下方浮出 |
| | `text-field` | 标签聚焦 / 有值时上浮到边线，支持错误、提示与禁用态 |
| | `select-field` | 下拉选择：浮动标签 + 选项列表，点击或方向键展开，Enter 选中、Esc 收起、首字母跳转 |
| | `choice-group` | 单选 / 复选组：圆形单点弹性放大、方形对勾描出，原生 input 承载键盘 |
| | `textarea-field` | 多行输入：随内容增高，底部提示与字数计数并排，到上限计数转警示色 |
| | `slider-range` | 原生滑杆，轨道随值填充强调色，滑块按下放大回弹 |
| | `number-stepper` | 数字步进器：圆形 ± 夹住可输入数值，方向键 / 翻页键 / 直接输入，越界夹紧并禁用对应按钮；数值变化时数字带方向回弹 |
| | `badge` | 状态徽章：neutral / accent / success / warning / danger 五种语气，可选状态圆点 |
| | `pagination-bar` | 页码自动折叠中间页，当前页强调色胶囊，边界禁用箭头 |
| | `breadcrumb-trail` | 路径导航，链接悬停下划线展开，末项 `aria-current` |
| | `stepper-flow` | 横向 / 纵向步骤条，完成项变对勾并点亮连线 |
| | `progress-meter` | 条形 / 环形进度，数值缓动，百分比可隐藏 |
| | `loading-button` | 受控三态按钮：加载旋转、成功描对勾并轻弹 |
| | `date-picker` | 浮动标签日历输入：键入 YYYY-MM-DD 或点日历展开，切换月份，min / max 禁用越界日期 |
| | `spinner` | 三档圆环加载指示器，前景弧随节奏伸缩，accent / muted 两种语气 |
| | `separator` | 水平 / 垂直分割线，两端向透明淡出，可带中间标签 |
| | `form-field` | 字段级校验封装：标签 + 必填徽标 + 输入框 + 提示 / 错误二选一 |
| **text** 文本与数字 | `text-reveal` | 标题按行从遮罩下升起，stagger 令牌错开 |
| | `shimmer-text` | 背景裁剪流光，不复制文本节点 |
| | `digit-roll` | 每位数字一列滚轮，按位独立滚动 |
| | `typewriter` | 逐字打出并保留光标，`aria-label` 给出完整文本 |
| | `text-scramble` | 悬停 / 聚焦时噪声字符逐步解码为原文 |
| | `word-rotate` | 多词垂直轮播，尾部克隆首词无缝循环 |
| | `marquee` | 双份轨道无缝平移，悬停暂停，边缘渐变遮罩 |
| | `gradient-text` | 背景裁剪到文字上的流动渐变标题 |
| | `count-up` | 数字从起始值缓动到目标值，时长读令牌 |
| | `split-text` | 文案按字符 / 单词逐字上浮，读屏读到整句 |
| | `highlight-marker` | 荧光笔从左向右划过高亮，原生 `mark` |
| **overlay** 浮层与折叠 | `modal-scale` | 关闭动画结束后才真正隐藏，避免闪断 |
| | `toast-stack` | 旧通知缩小后退形成堆叠，进度条计时 |
| | `accordion-morph` | `grid-template-rows: 0fr → 1fr`，不测量像素 |
| | `tooltip` | 四向定位气泡，悬停 / 聚焦显示，箭头随向翻转 |
| | `dropdown-menu` | `role="menu"` 菜单，↑↓ / Home / End / Esc / 外部点击 |
| | `drawer-sheet` | 左 / 右 / 底抽屉，遮罩 + 面板过渡，Esc 与遮罩关闭 |
| | `popover` | 锚定气泡面板，Esc / 外部点击关闭并归还焦点 |
| | `context-menu` | 右键位置收敛在容器内，菜单键 / Shift+F10 也能打开 |
| | `lightbox` | 缩略图打开原生 `dialog` 灯箱，自带焦点圈定 |
| | `banner` | 可关闭公告条，高度与透明度一起收起，三种语气 |
| | `confirm-dialog` | 确认弹窗：原生 dialog + 遮罩，标题、说明与取消 / 确认，danger 语气用于不可逆操作 |
| | `command-palette` | ⌘K 命令面板：原生 dialog 顶部弹出，搜索实时过滤分组，↑↓ 移动、Enter 执行 |
| | `hover-card` | 悬停 / 聚焦展开的富信息卡片，支持上下两个方向，移出或失焦收起 |
| | `menubar` | 桌面式横向菜单栏：← → 切换菜单，↑↓ / Home / End 移动，Esc 归还焦点 |
| **surface** 背景与卡片 | `aurora-bg` | 三团模糊色斑不同周期漂移，纯 CSS |
| | `spotlight-card` | 指针聚光同时点亮填充与 1px 描边（mask 合成） |
| | `tilt-card` | 3D 倾斜，内容层 `translateZ` 浮起 + 高光跟随 |
| | `glow-card` | 指针跟随的 1px 光环 + 内部柔光 |
| | `border-beam` | `@property` 注册角度，锥形渐变光束沿边框旋转 |
| | `flip-card` | 悬停 / 聚焦 / 受控 `data-flipped` 翻面，透视 900px |
| | `glass-card` | backdrop-filter 毛玻璃 + 悬停反光斜扫 |
| | `stack-cards` | 卡片叠成一摞，悬停或按钮扇形展开 |
| | `animated-list` | 消息流列表逐条淡入滑升，头像首字母回退 |
| | `bento-grid` | 便当格拼版，wide / tall / big 跨度与悬停光晕 |
| | `scroll-progress` | 页顶阅读进度条随滚动推进 |
| | `orbiting-circles` | 图标沿虚线圆环匀速环绕并保持直立 |
| | `meteors` | 流星雨装饰层持续划落 |
| | `skeleton-loader` | 文本 / 头像占位骨架，流光由令牌定时，减弱动态时静止 |
| | `avatar-stack` | 重叠头像悬停展开，首字母回退、状态圆点与 +N 溢出 |
| | `timeline-rail` | 竖直轨迹串联时间与事件，当前节点带强调色光环 |
| | `empty-state` | 空态三件套：说明「这里会有什么」的图形 + 一句为什么空 + 一个可选动作，起步 / 无结果 / 出错三种语气 |
| | `data-table` | 可排序、可勾选表格：表头排序按钮带 `aria-sort`，行选中整行点亮，全选支持半选态 |
| | `navbar` | 胶囊顶部导航：当前项 `aria-current` + 强调色指示点，窄屏收进菜单面板 |
| | `sidebar` | 可折叠侧边导航：236px ↔ 68px，当前项左强调条，折叠后文字留给读屏 |
| | `avatar` | 单个用户头像：断图回退首字母、三档尺寸、圆形 / 圆角方形与状态圆点 |
| | `scroll-area` | 细滚动条的受限滚动容器，可聚焦后用方向键 / PageDown 滚动 |
| | `tree` | 文件树 / 层级列表：箭头旋转 + 缩进，键盘展开、进入子级、选中 |
| | `resizable` | 双栏可拖拽分隔面板：手柄拖动改比例，方向键微调、Home / End 到边界 |
| **motion** 场景动效 | `tilt-gallery` | 相册卡片堆扇形展开，点开倾斜翻转，关闭时按缩略图当前角度飞回 |
| | `scroll-stack` | 卡片随滚动吸附叠放，被盖住的卡片缩小变暗 |
| | `depth-carousel` | 卡片沿 Z 轴排成纵深轨道，拖拽 / 滚轮 / 方向键 / 圆点切换 |
| | `flying-posters` | WebGL2 海报墙，经过视口时绕轴在 3D 里翻飞 |
| | `morph-slider` | 着色器滑块，四张图按融化 / 涟漪 / 剪切 / 旋涡互相替代 |
| | `circular-gallery` | WebGL2 弧形画廊，卡片沿弧线弯折无限滚动，点中间展开 |


### 按开发模块找

同一批组件也可以按 app / 网页开发的功能模块来选，每个模块都不少于两个：

| 模块 | 组件 |
|---|---|
| 表单输入（15） | toggle-switch · check-draw · input-feedback · rating-stars · segmented-control · pin-input · text-field · select-field · choice-group · textarea-field · slider-range · **number-stepper** · **file-drop** · **date-picker** · **form-field** |
| 导航（8） | tabs-slide · pagination-bar · breadcrumb-trail · stepper-flow · **dock** · **scroll-progress** · **navbar** · **sidebar** |
| 反馈与加载（7） | toast-stack · banner · progress-meter · skeleton-loader · empty-state · **scroll-progress** · **spinner** |
| 数据展示（10） | count-up · digit-roll · rating-stars · avatar-stack · timeline-rail · **animated-list** · badge · **data-table** · **tree** · **avatar** |
| 浮层与菜单（12） | tooltip · dropdown-menu · popover · modal-scale · drawer-sheet · context-menu · lightbox · **sheet-bottom** · confirm-dialog · **command-palette** · **menubar** · **hover-card** |
| 内容容器（9） | accordion-morph · flip-card · glass-card · glow-card · spotlight-card · tilt-card · border-beam · stack-cards · **bento-grid** |
| 布局与分隔（3） | **separator** · **scroll-area** · **resizable** |
| 文本动效（12） | text-reveal · shimmer-text · digit-roll · typewriter · text-scramble · word-rotate · marquee · gradient-text · count-up · split-text · highlight-marker · **blur-text** |
| 操作按钮（7） | ripple-button · magnetic-button · copy-button · like-button · theme-toggle · loading-button · **shimmer-button** |
| 场景动效（8） | tilt-gallery · scroll-stack · depth-carousel · flying-posters · morph-slider · circular-gallery · **orbiting-circles** · **meteors** |

加粗为本轮新增；`rating-stars`、`count-up` 等跨模块复用，所以各模块之和大于 88。

每个组件页都公开：实时预览（可切明暗/减弱动效/重播）、CSS /（含核心 JS 时）JS / HTML / React / Vue / Svelte 源码、用到的令牌清单、无障碍说明、gzip 体积。6 个场景动效组件共用一份零依赖核心 `<slug>.js`（无 import、无第三方库，WebGL 组件用裸 WebGL2 + rAF 补间），三框架封装只做挂载与销毁，CLI 安装时自动一并带上。

![组件详情页（浅色）](docs/screenshots/detail-light.png)

## 设计令牌

`packages/tokens/tokens.json` 是唯一数据源，`npm run build:tokens` 生成令牌产物：

- `dist/tokens.css` — CSS 变量（默认深色，`[data-theme="light"]` 覆盖为浅色）
- `dist/tailwind.css` — Tailwind CSS v4 `@theme` 桥接
- `dist/tokens.flat.json` — 扁平表，供设计工具消费
- `dist/figma-variables.json` — 由扁平表派生的 Figma Variables 最小适配
- `dist/presets/` — 3 色 × 7 强调色 × 3 动效正交预设 CSS 与 `index.json`

| 组 | 令牌 |
|---|---|
| duration | `--v-dur-1..4`（120 / 220 / 380 / 620ms）、`--v-stagger`（70ms）、场景动效刻度 `--v-dur-press` `--v-dur-fade` `--v-dur-bend` `--v-dur-stack-close` `--v-dur-stack-open` `--v-dur-tilt-close` `--v-dur-stack-scale` `--v-dur-morph`（100 / 130 / 190 / 230 / 260 / 270 / 390 / 1100ms） |
| easing | `--v-ease-out` `--v-ease-spring` `--v-ease-in-out` `--v-ease-in` `--v-ease-out-quad` `--v-ease-spring-strong` `--v-ease-spring-soft` |
| distance / blur / scale | `--v-dist-1..4` `--v-blur-1..3` `--v-scale-1..3` |
| color | `--v-bg` `--v-surface` `--v-surface-2` `--v-border` `--v-text` `--v-muted` `--v-accent` `--v-accent-ink` `--v-accent-2` `--v-success` `--v-danger` `--v-warning` |
| radius / space / shadow | `--v-r-1..4` `--v-r-full` `--v-s-1..7` `--v-shadow-1..3` |

**减弱动效只写一次**：

```css
@media (prefers-reduced-motion: reduce) {
  :root { --v-dur-1: 1ms; --v-dur-2: 1ms; /* … 全部时长压到 1ms */ }
}
```

任何只用 `--v-dur-*` 写过渡的组件都会自动安静下来；每个组件文件里仍保留显式 `@media (prefers-reduced-motion: reduce)` 守卫，防止有人把 CSS 抠出去单独用时丢失降级。

![令牌 Playground](docs/screenshots/playground.png)

## 仓库结构

```
packages/
  tokens/        tokens.json 单一数据源 + 零依赖构建脚本
  cli/           @vela-ui/cli（list / search / add / tokens，支持 --framework）
  mcp/           @vela-ui/mcp（stdio MCP server：search_components / get_component / list_blocks / get_block / list_presets / get_tokens）
registry/        唯一组件数据源，每个组件一个目录
  <slug>/        meta.json · <slug>.css · demo.html · <slug>.jsx / .vue / .svelte · 可选 <slug>.js（零依赖核心，可显式 meta.budget 提额）
  _shared/       预览页共用样式与主题桥接
blocks/          场景区块数据源（L2，仅组合现有组件）
  <name>/        meta.json · block.html · block.css · block.js（可选）
scripts/         build-site.mjs 静态站生成 · check.mjs 质量门禁 · serve.mjs
                 check-presets.mjs 预设门禁 · check-blocks.mjs 区块门禁
                 check-taste.mjs 品味审计（反模式 + 文档漂移）
                 framework-check.mjs 跨框架冒烟 · visual.mjs 视觉回归
                 a11y.mjs axe 无障碍扫描 · mcp-check.mjs MCP 协议冒烟
constraints.json 可校验质量门槛（体积预算 / 减滑上限 / a11y 阈值），门禁脚本从它读取
DESIGN.md        设计语言基准：气质 / 颜色角色 / 字体 / 表面 / 交互四态 / 构图 / 动效决策表 / 反模式
skills/vela-ui/  可被 AI 编程助手加载的 SKILL.md
tests/
  frameworks/    React / Vue / Svelte 真实交互测试页（Vite 构建）
  visual/        282 张视觉基线（88 组件 + 6 blocks × light / dark / reduced-motion）
apps/docs/       构建产物：index / 88 个组件页 / blocks 画廊与详情 / presets 预设画廊 / design 设计语言 / playground / r/*.json / llms.txt / sitemap.xml / robots.txt / assets/og.png
.github/         CI（verify + a11y + frameworks + visual）与 Pages 部署、issue/PR 模板
```

构建产物同时提供：`apps/docs/r/index.json` 全量索引、`apps/docs/r/<slug>.json` shadcn 兼容 registry item（内嵌文件内容，可直接 `fetch` 后落盘）、`apps/docs/llms.txt` 给编码代理的机器可读目录。

## 质量门禁

`npm run check`（CI 与本地同一份；体积预算等阈值读自根目录 `constraints.json`）：

1. **元数据完整** — name / title / titleZh / description / category / variants / deps / a11y / frameworks 必填，slug 必须等于目录名
2. **令牌合规** — 去掉注释与 reduced-motion 块后，不允许出现裸的 `\d+ms` 或 `cubic-bezier(`
3. **linear 只给循环** — `transition` 里禁用 `linear`（循环 `animation` 与 `visibility` / `display` 这类离散过渡除外）
4. **降级守卫** — 必须有 `prefers-reduced-motion: reduce` 块
5. **交互三态** — 可点组件（`cursor: pointer`）必须有 `:hover`、`:active` 与 `:focus-visible` / `:focus-within`；输入型组件必须有 `:hover` 与焦点样式
6. **体积预算** — CSS 与三种封装各自 gzip ≤ 1.5 KB
7. **Demo 完整** — 必须链接 tokens / bridge / 自身 CSS，且具备 landmark 或 ARIA 语义
8. **封装可用** — JSX 导出与 `className` 约定；Vue SFC 经 `@vue/compiler-sfc` 编译；Svelte 5 经 `svelte/compiler` 编译且 0 warning
9. **产物齐全** — 每个组件在 `components/`、`demos/`、`r/` 均有产物
10. **计时跟令牌** — JSX / Vue / Svelte 禁止裸 `setTimeout` 毫秒数，必须从 `--v-dur-*` 读取

品味层由 `npm run check:taste` 单独守门（`DESIGN.md` § 09 里可机器判定的部分，外加文档漂移）：不用 emoji 当图标、不写占位文案、不写 `transition: all`、不用纯黑做底或文字、`DESIGN.md` 引用的每个 `--v-*` 令牌都必须在 `tokens.css` 里存在、README / `SKILL.md` / workflow 里的组件数 · 区块数 · 基线数 · gzip 汇总必须与磁盘一致、首页 principles 必须是 bento 而不是等宽三列。剩下三条只能靠人：一屏一个主 CTA、一屏一个强动效、悬停不冒出控件。

预设层由 `npm run check:presets` 单独守门：键集合、WCAG AA 对比度、时长单调、reduced-motion 收敛、Figma 适配一致与默认零漂移。

无障碍由 `npm run test:a11y` 单独守门：axe-core 扫 31 个关键页 × 深 / 浅两套（减弱动态模式下取样避免动画误报），只报 serious / critical，与 `a11y-baseline.json` 对比只拦新增；当前 0 条。

区块层由 `npm run check:blocks` 单独守门（L1 的 88 组件门禁一条不放宽）：

1. **元数据与白名单** — `meta.uses` 每个 slug 必须是 `registry/` 里真实存在的组件，且 `block.html` 必须真的用到了它的类；推荐预设必须在预设目录里
2. **命名空间隔离** — `block.css` 只能定义 `.v-block` / `.vb-<name>__*`，`block.html` 只能用自有类名与 `meta.uses` 组件的类名，防止重复造组件或串改
3. **令牌纯净** — `block.css` 禁止裸毫秒、裸 `cubic-bezier()`、裸色值（hex / rgb / hsl / 命名色）；`block.js` 禁止硬编码色值与裸计时
4. **降级与无障碍** — 必须有真正的 `prefers-reduced-motion` 守卫；`block.js` 涉及动效时必须查询 reduced-motion；landmark + `aria-label(ledby)`、按钮必须有可访问名称、禁止内联 `style`
5. **体积预算** — 布局 CSS ≤ 4 KB gzip，增强 JS ≤ 2 KB gzip，零 import / require
6. **产物一致** — 构建出的 demo、`r/blocks/<name>.json`（`registry:block`，`registryDependencies` 指向各组件）、`r/blocks/index.json`、`blocks.html` 与 `blocks/<name>.html` 必须与源码逐字节一致

当前 88 个组件 CSS 合计 **72.1 KB (gzip)**，零依赖核心 JS 合计 **41.6 KB (gzip)**，三种封装合计 **167.8 KB (gzip)**，运行时依赖 **0**。默认体积预算 CSS / 封装 1536 B、核心 2048 B；14 个组件在 `meta.budget` 里显式提额（6 个场景动效 + 命令面板 / 日期选择 / 侧栏 / 树 / 可拖拽分隔等交互组件；上限 CSS 8192 / 核心 16384 / 封装 4096 B），门禁只认显式声明。

## 测试与验证

| 命令 | 做什么 |
|---|---|
| `npm run verify` | `build` + `check` + `check:taste`：生成令牌 / 文档站 / registry，跑 10 道组件门禁与 8 条品味审计 |
| `npm run check:presets` | 3 色 × 7 强调色 × 3 动效预设层的对比度、覆盖范围、零漂移与导出一致性门禁 |
| `npm run check:taste` | 品味审计：8 条反模式与文档漂移规则（emoji 图标、占位文案、`transition: all`、纯黑、DESIGN 令牌存在性、README 计数与体积汇总、首页 bento） |
| `npm run check:blocks` | 场景区块门禁：组件白名单、命名空间隔离、令牌纯净度、reduced-motion 守卫、4 KB / 2 KB 体积预算与构建产物一致性 |
| `npm run test:cli` | 隔离目录实测 CLI 的布尔 flag、安装、`preset --list` 与 `init` |
| `npm run test:a11y` | axe-core 扫描 31 页 × 深浅两套，只拦新增 serious / critical（当前 0 条） |
| `npm run test:mcp` | 起 `packages/mcp/bin/vela-mcp.mjs` 走 stdio JSON-RPC：initialize / tools/list / 6 个工具 / 错误分支 |
| `npm run test:frameworks` | Vite 构建 88 个组件的 React / Vue 3 / Svelte 5 测试页，Chromium 里真实操作 213 项：开关、标签滑动、校验、弹窗 Esc 与焦点圈定、通知堆叠、菜单键盘导航、抽屉、复制态、星级键盘、验证码自动跳格、数字步进器边界夹紧、下拉选择键盘提交、单选复选切换、多行输入计数、确认弹窗 Esc 与确认、徽章语气、数据表格排序与半选、日期选择、命令面板键盘选择、侧栏折叠、树键盘导航、可拖拽分隔、气泡与右键菜单、灯箱、横幅收起、输入框输入、滑杆方向键、分页切换、相册翻卡、滚动叠卡、纵深轮播、WebGL 海报墙、着色器滑块与弧形画廊…… |
| `npm run visual` | 282 张截图（88 组件 + 6 blocks × light / dark / reduced-motion）与 `tests/visual/` 基线逐像素比对，允许 0.2% 差异 |
| `npm run visual:update` | 有意改视觉时更新基线；diff 图写入 `tests/visual/diffs/` |

视觉基线对无限动画做「暂停在固定时刻」处理，连跑两次为 0 像素差异。

## 本地运行

```bash
npm ci                  # 安装开发依赖（构建本身仍是零依赖，只需 Node ≥ 20）
npm run build           # tokens → docs → registry
npm run check           # 质量门禁
npm run check:presets   # 预设层门禁
npm run check:blocks    # 区块门禁
npm run check:taste     # 品味审计（反模式 + 文档漂移）
npm run test:cli        # CLI 冒烟
npm run test:mcp        # MCP server 协议冒烟
npm run test:a11y       # axe 无障碍扫描
npm run test:frameworks # React / Vue / Svelte 交互冒烟
npm run visual          # 视觉回归
npm run dev             # http://127.0.0.1:4173/index.html
```

## 路线图

- [x] Vue 3 / Svelte 5 薄封装（88 × 2，已通过真实浏览器交互测试）
- [x] 视觉回归 CI 对齐（282 张基线：88 组件 + 6 blocks × 明 / 暗 / reduced-motion；Linux 基线 + 字体锁定 + 固定 Chromium，CI 全绿，见 [PLAN §11](./PLAN.md)）
- [x] 组件扩充 13 → 27（v0.3）然后 27 → 41（v0.4：补微交互、文本特效、浮层与卡片，全部带三框架封装、跨框架断言与基线）
- [x] 场景动效 `motion` 分类 41 → 47（v0.5：tilt-gallery · scroll-stack · depth-carousel · flying-posters · morph-slider · circular-gallery；零依赖核心 + 三框架薄包装，WebGL 组件用裸 WebGL2 + rAF，不引 gsap / ogl）
- [x] 组件提案与投稿审核流程（issue / PR 模板、审核 SLA、[贡献者墙](./CONTRIBUTORS.md)）
- [x] GitHub Pages 上线文档站与 registry
- [x] 主题预设层（3 色 × 7 强调色 × 3 动效正交覆盖、WCAG AA 门禁、Figma Variables 适配、Playground 实时切换）
- [x] 设计语言 `DESIGN.md` + 站点 `/design.html`：交互三态补齐（悬停 5 / 按压 17），`check.mjs` 增补 linear 与交互三态门禁
- [x] 品味落地：`empty-state` 空态组件（第 68 个）、首页 principles 改 bento 非对称布局、`check:taste` 品味审计（反模式 + 文档漂移）
- [x] 数字步进器 `number-stepper`（第 69 个，输入取用参考 soft-card `.sc-stepper`）：圆形加减按钮 + 可输入数值、方向键 / PageUp·PageDown / 回车提交、边界夹紧与按钮禁用
- [x] 表单与状态补齐（第 70–74 个）：`select-field` 下拉选择、`choice-group` 单选/复选组、`textarea-field` 多行输入、`confirm-dialog` 确认弹窗、`badge` 状态徽章
- [x] 数据、导航与布局补齐（第 75–88 个）：`data-table` 数据表格、`date-picker` 日期选择、`command-palette` 命令面板、`navbar` 胶囊导航、`sidebar` 可折叠侧栏、`spinner` 加载指示、`avatar` 头像、`hover-card` 悬停卡片、`separator` 分隔线、`scroll-area` 滚动区、`form-field` 字段封装、`menubar` 菜单栏、`tree` 树、`resizable` 可拖拽分隔
- [x] 场景 blocks 层协议与全部 6 个区块（独立门禁 `check:blocks`、blocks 画廊与详情页、`vela add --block`、`registry:block`，见 [PLAN-v05.md](./PLAN-v05.md)）
- [ ] 18 张 blocks 专属视觉基线（仅 Linux CI 生成，6 个区块已齐、待接入）
- [ ] npm 发布 `@vela-ui/cli` 与自定义域名（代码与 `npm pack` 已就绪，待填凭证 / DNS）

## 贡献者

见 [CONTRIBUTORS.md](./CONTRIBUTORS.md)。首个外部 PR 合并后上墙；issue 3 个工作日内首次响应，提案 7 天内给结论。

## 许可

MIT。可以自由商用、修改、再分发。参考项目的设计理念可以借鉴，**但本仓库所有代码均为重写**，未复制 Aceternity / React Bits / Transitions.dev / Uiverse 的源码（其许可也禁止再分发组件本身）。

---

<sub>暂定名 Vela UI，仓库路径 / npm scope / 域名集中在 `scripts/build-site.mjs` 顶部与各 `package.json`，可一处替换。</sub>
