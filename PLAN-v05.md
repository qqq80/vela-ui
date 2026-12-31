# Vela UI v0.5 方案：主题预设层（3）+ 场景 blocks 层（2）

> 目标：从「41 个可复制组件」升级为「一套令牌统摄下的可组合体系」，不稀释现有 L1 门禁与 123 张视觉基线。
>
> 现状（2026-12-31）：已扩到 47 个组件 / 5 类（新增 `motion` 场景动效 6 件，均带零依赖核心 `<slug>.js` 与 `meta.budget` 显式提额），视觉基线 141 张；本文其余 41 / 123 的数字为 v0.5 立项时的原始记录。

## 0. 盘点结论（先纠偏）

现有单源已经具备的底座，**不重造**：

| 已有能力 | 位置 | 结论 |
|---|---|---|
| 令牌单源 | `packages/tokens/tokens.json` | 仅 dark/light 两套颜色 + 一套 motion/radius/space/shadow |
| CSS 变量产物 | `packages/tokens/dist/tokens.css` | 含 `:root` dark、`[data-theme='light']`、reduced-motion 1ms |
| Tailwind v4 桥 | `packages/tokens/dist/tailwind.css` | `@theme` 全部指向 `var(--v-*)`，预设切换自动生效 |
| 设计工具中间格式 | `packages/tokens/dist/tokens.flat.json` | 扁平表，缺 Figma Variables 导入格式适配 |
| 实时调参 | `apps/docs/playground.html` + `registry/_shared/bridge.js` | 已支持 `--v-*` 的 `postMessage` 覆盖，缺预设切换入口 |

因此 v0.5 的真实增量是：**在 `tokens.json` 之上增加正交的「预设覆盖层」**，以及**用现有 41 件组合出可直接复制的场景 blocks**。默认预设数值与当前 `tokens.json` 完全一致 → 41 组件零改动，123 张基线零漂移。

---

## 1. 分层模型与门禁边界

| 层 | 对象 | 硬约束（不可放宽） | 可放宽 |
|---|---|---|---|
| **L1 组件** | `registry/*` 41 件 | 元信息、令牌单源、reduced-motion 生效、focus-visible、三框架封装、每文件 ≤1536 B gzip、123 张视觉基线 | 无 |
| **L2 场景 blocks** | `blocks/*` 首批 6 件 | 仅用 `--v-*` 令牌/无裸毫秒与贝塞尔、reduced-motion 守卫、引用的组件均存在于 L1、语义地标与无障碍标注、独立预览页、独立视觉基线 | 布局 CSS ≤4 KB gzip；不提供三框架封装（输出纯 HTML，由使用者自行套框架） |
| **L3 预设** | `packages/tokens/presets/*` | 令牌键集合与 base 完全一致、WCAG AA 对比度、时长单调递增、reduced-motion 仍压至 1ms、导出物与 flat.json 数值一致 | 颜色与动效数值自由 |

门禁实现：`scripts/check.mjs` 保持 L1 不变；新增 `scripts/check-presets.mjs` 与 `scripts/check-blocks.mjs`，CI 增加 `presets` / `blocks` 两个 step，与现有 `verify` / `frameworks` / `visual` 并行。

---

## 2. 主题预设层（3）

### 2.1 正交数据模型

避免「颜色 × 强调色 × 动效」组合爆炸，预设分三类独立覆盖，而不是 N×M×K 个套餐：

```
packages/tokens/
  tokens.json                       # base，唯一真源，键名不变
  presets/
    color/
      electrolime.json              # 默认 = 当前 tokens.json 数值（零漂移）
      paper-ink.json                # 纸感克制：低饱和暖灰 + 墨蓝强调
      noir-neon.json                # 暗夜霓虹：高对比紫/青
    accent/
      theme.json                    # 默认 = 空覆盖，跟随颜色预设自带的强调色
      lime.json / ocean.json / rose.json / amber.json / violet.json / teal.json
                                    # 只覆盖 accent / accent-ink / accent-2，可叠加到任意颜色预设
    motion/
      signature.json                # 默认 = 当前 motion 数值
      crisp.json                    # 干脆：时长 -35%，spring 回弹收敛
      ceremonial.json               # 舒展：时长 +40%，错开间距加大
  presets.json                      # 索引：id / label / description / swatches / a11y 结果
```

每个文件只写**覆盖键**（不复制全量），合成规则 `base ⊕ colorPreset ⊕ accentPreset ⊕ motionPreset`。
强调色选择器用 `:root[data-accent="<id>"]`（特异度 0,2,0）与 `:root[data-accent="<id>"][data-theme="light"]`（0,3,0），始终压过 `[data-preset]` 规则，与引入顺序无关。

### 2.2 扩展 `packages/tokens/build.mjs`

在现有 3 个产物之外新增：

- `dist/presets/colors/<id>.css`：`[data-preset="<id>"]` 与 `[data-preset="<id>"][data-theme="light"]` 下的颜色覆盖；`dist/presets/accents/<id>.css` 只覆盖 `accent / accent-ink / accent-2`；`dist/presets/motion/<id>.css` 同理。
- `dist/presets/index.json`：预设清单与默认组合，供 CLI / 文档站 / `llms.txt` 消费。
- `dist/figma-variables.json`：由现有 `tokens.flat.json` 转换的 Figma Variables 导入格式（Collections: `Color` / `Motion` / `Radius` / `Space` / `Shadow`，modes: `dark` / `light`）。**只做格式适配，不新增第二套真源**；先交付最小可用结构，待 Figma 端实测后校准 schema。
- `apps/docs/r/presets/*.css` 与 `apps/docs/r/figma-variables.json`：随 registry 一起发布，CLI 可按需取。

`dist/tailwind.css` 不改：因为 `@theme` 引用的是 `var(--v-*)`，切换 `data-preset` 自动生效，这是现有桥的最大收益。

### 2.3 门禁 `scripts/check-presets.mjs`

1. 键集合校验：每个预设的键必须是 base 对应分组的子集，不得新增令牌名。
2. 对比度校验（WCAG AA）：`text/bg`、`text/surface`、`accent-ink/accent` ≥ 4.5:1，`muted/bg`、`accent-2/bg`、`accent-2/surface` ≥ 3:1，dark 与 light 双向检查。强调色预设另需在**每一套**颜色预设的明暗底上校验 `accent-ink/accent` ≥ 4.5:1 与 `accent-2` ≥ 3:1，并限制键集合只能是 `accent / accent-ink / accent-2`（不得借强调色预设改底色）。
3. 动效校验：`dur-1 < dur-2 < dur-3 < dur-4`，reduced-motion 块仍覆盖全部 `--v-dur-*` 为 1ms。
4. 一致性校验：`dist/figma-variables.json` 每个值等于 `dist/tokens.flat.json` 对应值（默认预设）。
5. 零漂移校验：默认预设合成结果 === `tokens.json`，防止默认值被误改导致 123 张基线失效。

### 2.4 CLI 与文档站接入

- `vela preset --list`：列出可用颜色/强调色/动效预设及对比度结论。
- `vela init --preset paper-ink --accent ocean --motion crisp --framework vue`：生成 `vela.config.json`（记录默认框架、预设组合、输出目录）+ 复制 `vela-tokens.css` 与**仅所选**预设 CSS 到全局样式目录，并打印一行 `@import`。不复制全部预设，保持「复制即拥有」；强调色为默认 `theme` 时不复制任何强调色文件。
- `vela add --block <name>`（见 §3）：读取 `vela.config.json` 决定默认框架。
- `playground.html`：新增「颜色预设 × 强调色预设 × 动效预设」三个下拉，通过既有 `vela:vars` 通道把合成后的 `--v-*` 推给预览 iframe；首页加「三套气质」并排对照卡片。

---

## 3. 场景 blocks 层（2）

### 3.1 协议

```
blocks/
  <block-name>/
    meta.json        # name, title, titleZh, order, description, descriptionEn, uses:[slugs], presets:{color,accent,motion}, previewHeight, tags, a11y
    block.html       # 片段：<section class="v-block vb-<name>" data-block="<name>" aria-labelledby="…">，只用组件类 + 自有 .vb-<name>__* 类
    block.css        # 场景布局，仅用 --v-* 令牌与自有命名空间，≤ 4 KB gzip，自带 reduced-motion 守卫
    block.js         # 可选渐进增强：零 import/require、≤ 2 KB gzip、不写死色值与计时，涉及动效时查询 prefers-reduced-motion
```

- **不改动 `registry/` 任何文件**，blocks 单独计数，不影响 `r/index.json` 的 `count: 41`。
- **demo 不手写**：首轮实测发现手写 `demo.html` 会和 `block.html` 形成双份真源；改为 `build-site.mjs` 用片段 + 共享壳生成 `apps/docs/demos/blocks/<name>.html`（链接 tokens / demo.css / 各组件 CSS / 区块 CSS 与可选 JS），`bridge.js` 照常接管主题、动效与 `vela:vars`。
- shadcn 协议：`type: "registry:block"`，`registryDependencies` 指向同域 `/r/<slug>.json`（避免把组件源码重复嵌进每个 block）；`vela add --block` 则按 `meta.uses` 递归安装，实现一次命令开箱即用。

### 3.2 首批 6 个 blocks（全部由现有 41 件组合）

| block | 场景 | 复用的组件 |
|---|---|---|
| `pricing-card` | 定价卡 | `glow-card` · `toggle-switch` · `ripple-button` · `gradient-text` · `tooltip` |
| `settings-panel` | 应用设置面板 | `modal-scale` · `tabs-slide` · `toggle-switch` · `segmented-control` · `input-feedback` · `toast-stack` |
| `notification-center` | 通知中心 | `popover` · `toast-stack` · `banner` · `check-draw` |
| `auth-screen` | 登录 / 验证码 | `glass-card` · `pin-input` · `input-feedback` · `ripple-button` · `shimmer-text` |
| `metrics-hero` | 数据看板 Hero | `count-up` · `digit-roll` · `aurora-bg` · `marquee` · `spotlight-card` |
| `media-gallery` | 媒体画廊 | `lightbox` · `stack-cards` · `tilt-card` · `context-menu` · `copy-button` |

### 3.3 门禁 `scripts/check-blocks.mjs`

1. `meta.uses` 每个 slug 必须在 `registry/` 存在，且 `block.html` 必须真的用到该组件的类；`meta.presets` 必须命中预设目录。
2. `block.html` / `block.css` 不含裸毫秒、裸 `cubic-bezier`、裸色值（hex / rgb / hsl / 命名色）；`block.html` 禁用 `<script>` / `<style>` / 内联 `style`。
3. 命名空间隔离：`block.css` 只能定义 `.v-block` 与 `.vb-<name>__*` / `.vb-<name>--*`；`block.html` 只能用自有类名、`is-*` 状态钩子与 `uses` 组件的类名。
4. `block.css` 含 `@media (prefers-reduced-motion: reduce)` 且确实关闭动效；gzip ≤ 4 KB。`block.js` 可选，gzip ≤ 2 KB，禁 import / require / 写死色值 / 裸计时，加动效时必须查询 `prefers-reduced-motion`。
5. `block.html` 含语义地标与可访问名称（landmark + `aria-label(ledby)`），按钮必须有可见文字或 `aria-label`；`data-block="<name>"` 必填。
6. 构建产物一致：`apps/docs/demos/blocks/<name>.html`、`apps/docs/r/blocks/<name>.json`（`registry:block` + `registryDependencies`）、`r/blocks/index.json`、`blocks.html` 画廊与 `blocks/<name>.html` 详情页必须存在且内容与源码一致。
7. 视觉基线：6 × 3 = 18 张，存 `tests/visual-blocks/`，与 L1 的 123 张分离，仅在 Linux CI 生成（待其余 5 个区块就位后接入）。

### 3.4 实施记录

- **2026-12-31 · 首个区块验证流程（`pricing-card`）**：`blocks/pricing-card/`（meta / block.html / block.css 1.2 KB gzip / block.js 0.9 KB gzip，组合 glow-card · gradient-text · toggle-switch · ripple-button · tooltip）；`scripts/check-blocks.mjs` + `npm run check:blocks` 接入 CI；`build-site.mjs` 生成 blocks demo、`r/blocks/*.json`、blocks 画廊与详情页、`llms.txt` 与导航；CLI `vela add --block <name>`（复用组件安装逻辑，`--framework` / `--dir` / `--force` 照常生效）与 `cli-check.mjs` 回归。
- 浏览器实测：计费月/年切换（鼠标 + 键盘 Space）、tooltip 聚焦显示、ripple 水波生成与回收、glow 指针坐标、390px 无横向溢出、reduced-motion 下不生成水波但价格仍可切换。
- **2026-12-31 · 第二批区块（`auth-screen` · `metrics-hero`）**：`blocks/auth-screen/`（shimmer 标题 + glass-card 表单 + input-feedback 邮箱校验 + pin-input 4 位验证码 + ripple 提交；布局 CSS 1.3 KB gzip / JS 1.8 KB gzip）与 `blocks/metrics-hero/`（aurora-bg 背景 + 两个 count-up + digit-roll 逐位滚轮 + spotlight-card + marquee 指标条；布局 CSS 1.2 KB gzip / JS 1.3 KB gzip）；`cli-check.mjs` 新增 `add --block auth-screen` 安装回归。实测 44 项（Chromium）：邮箱错误/成功两态、自动跳格、整串粘贴、退格与方向键、ripple 回收、reduced-motion 关动画但交互可用、无 JS 降级、390px 无横向溢出（marquee 轨道靠 `contain: inline-size` 不撑破区块）、digits 跨位数重建、marquee 悬停暂停、spotlight 指针坐标、画廊与详情页、registry 与 llms.txt 一致。
- **2026-12-31 · 第三批区块（`settings-panel` · `notification-center` · `media-gallery`）**：6 个区块全部就位。`settings-panel`（tabs-slide 三分区 + toggle 开关 + segmented 密度 + input-feedback 备份邮箱 + modal-scale 危险确认 + toast-stack 反馈；css 950 B / js 2026 B gzip）；`notification-center`（popover + check-draw 类型筛选实时过滤 + banner 公告 + 逐条/全部已读 + toast-stack；css 1172 B / js 1974 B gzip）；`media-gallery`（lightbox 原生 dialog × 3 + context-menu 右键操作 + tilt-card 精选 + stack-cards 合辑 + copy-button；css 791 B / js 1928 B gzip）；`cli-check.mjs` 新增 `add --block settings-panel` 回归（6 组件依赖）。实测 61 项（`.tmp/verify-blocks3.cjs`）：tab 键盘切换、seg 胶囊、邮箱两态、modal Esc/确认、toast 关闭、popover 外点关闭、筛选过滤与计数、banner 收起、灯箱、tilt 指针、合辑展开、右键菜单方向键、390/320/768/1280 四视口无溢出、reduced-motion、无 JS 降级、画廊/详情页/registry/llms.txt 一致。
- 踩坑（同 metrics-hero）：demo 壳 body 为 grid，轨道按子元素 min-content 撑开 —— tabs（nowrap 标签）与 side（stack-cards 定宽 300px deck）都会把区块 min-content 抬过视口；在自有类上加 `contain: inline-size` 解决，右列加宽到 312px 容纳 deck。
- **待做**：18 张 blocks 基线（仅 CI 生成）、shadcn `registry:block` 跨目录解析实跑。

---

## 4. 实施与发布顺序

| 阶段 | 内容 | 验证 | 版本 |
|---|---|---|---|
| S1 | 预设数据 + `build.mjs` 扩展 + `check-presets.mjs` + playground 预设切换 | `npm run verify` + `node scripts/check-presets.mjs` + 123 基线零漂移 | v0.4.1 |
| S2 | 6 个 blocks + `check-blocks.mjs` + 文档站 blocks 画廊 + CLI `--block` | `npm run verify` + `test:cli` + `test:frameworks` + 18 张 blocks 基线 | v0.5.0 |
| S3 | 分发闭环（独立并行，不阻塞 S1/S2） | `@vela-ui/cli` 上架 npm、`npx shadcn@latest add` 实跑、v0.5 Release | — |

**明确不做**：迁 Astro、扩组件到 100+、引入运行时依赖、在 L1 门禁上开口子。

## 5. 已知风险

- **Figma 导入 schema**：`dist/figma-variables.json` 先按最小结构输出，需在有 Figma 的环境实测导入后再定稿；在此之前 `tokens.flat.json` 仍是稳定契约。
- **视觉基线环境**：本机 Windows 字体与 CI 的 Noto CJK 基线不一致（未改动组件也有 0.2–0.8% 字形差），任何新基线都必须在 `ubuntu-24.04` CI 生成与校验。
- **shadcn `registry:block` 行为**：`registryDependencies` 的跨目录解析需在 shadcn CLI 可用环境下实跑验证；若受限，则 `vela add --block` 作为主路径、shadcn 路径标注为实验性。
