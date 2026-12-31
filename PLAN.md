# Vela UI · 方案与计划

> 一句话：**框架无关、令牌驱动、源码可拷**的动效组件库 —— 一套 CSS 跑在 React / Vue / Svelte / 纯 HTML 里，动效不各写各的。

## 1. 定位

现有五个参考项目各占一角：Uiverse 有量没体系，Transitions.dev 有动效体系没组件，React Bits 绑定 React，Magic UI 绑定 shadcn/Tailwind，Aceternity 视觉强但授权封闭。Vela 的差异化锚点选**框架无关的动效内核**：

- **一个组件 = 一份 CSS + 少量原生 JS**。变体用 `data-variant` / `data-size` 表达，不依赖任何运行时框架。
- **所有时长、缓动、位移、模糊、缩放只允许取自令牌**（`--v-dur-*`、`--v-ease-*`、`--v-dist-*`、`--v-blur-*`、`--v-scale-*`）。改一个令牌，整站动效一起变。
- **reduced-motion 由令牌层统一兜底**：`prefers-reduced-motion: reduce` 时所有 `--v-dur-*` 降为 `1ms`，组件无需逐个判断——同时每个组件仍保留显式守卫以防脱离令牌被复制。
- **质量可验证**：每个组件在文档页上公开 gzip 体积、依赖数、无障碍说明；CI 卡体积预算与令牌合规。

**非目标**（v0.1 明确不做）：不做整站模板/Blocks、不做 Figma 插件、不做 npm 运行时包（复制源码模式）、不做表单/表格类重型业务组件（交给 shadcn/ui）。

## 2. 技术决策

| 决策点 | 选择 | 理由 |
|---|---|---|
| 核心形态 | 纯 CSS + 渐进增强 JS（≤ 30 行/组件） | 框架无关的前提；CSS 变量 + `transition` 能覆盖 90% 动效 |
| 变体机制 | `data-variant` / `data-size` / `data-state` 属性 | 无需条件渲染，SSR 友好，可被任意模板语言输出 |
| 分发协议 | 兼容 shadcn registry JSON | 白拿一个成熟 CLI 和用户习惯：`npx shadcn@latest add <url>` |
| 令牌源 | `packages/tokens/tokens.json` 单一数据源 | 同一份源生成 CSS 变量、Tailwind v4 `@theme`、交换 JSON |
| 文档站 | 零依赖 Node 静态生成 + 手写 CSS/JS | 不引入构建工具链，构建即产物；每组件独立页面利于索引 |
| 许可 | MIT（免费层） | 「集大成」靠社区供给，MIT 是企业与贡献者的最大公约数 |
| 依赖 | 0 运行时依赖；devDependencies 仅用于构建校验与浏览器测试 | `npm run build` 只需 Node ≥ 20；体积预算才有意义 |

> 合规：参考项目的设计理念（如 Transitions.dev 的命名空间 + 令牌做法）可借鉴，**代码一律重写**，不搬运 Aceternity / React Bits / Transitions.dev / Uiverse 的任何源码。

## 3. 仓库结构

```
vela-ui/
├── packages/
│   ├── tokens/            tokens.json + build.mjs → dist/{tokens.css, tailwind.css, tokens.flat.json}
│   └── cli/               bin/vela.mjs  (list / search / add)
├── registry/              唯一数据源：每个组件一个目录
│   └── <slug>/            meta.json · <slug>.css · demo.html · <slug>.jsx
│   └── _shared/demo.css   预览页共用布局（不进 registry 产物）
├── scripts/               build-site.mjs · check.mjs · serve.mjs
├── apps/docs/             产物：index.html · components/* · demos/* · playground.html · r/*.json · llms.txt
├── skills/vela-ui/        可被 AI 编程助手加载的 SKILL.md
└── .github/workflows/     CI：check + build
```

## 4. 组件清单（v0.4，41 个 / 4 类）

| 类别 | 组件 | 说明 |
|---|---|---|
| micro 微交互 | v0.1：`toggle-switch` `check-draw` `input-feedback` `tabs-slide`<br>v0.3：`theme-toggle` `ripple-button` `magnetic-button` `copy-button`<br>v0.4：`like-button` `rating-stars` `segmented-control` `pin-input` | 表单反馈与状态切换、主题切换、水波纹、磁吸、复制、喜欢、星级评分、分段选择、验证码 |
| text 文本与数字 | v0.1：`text-reveal` `shimmer-text` `digit-roll`<br>v0.3：`typewriter` `text-scramble` `word-rotate` `marquee`<br>v0.4：`gradient-text` `count-up` `split-text` `highlight-marker` | 标题入场、流光、数字滚动、打字机、噪声解码、词组轮播、跑马灯、渐变标题、数字增长、逐字浮现、荧光标记 |
| overlay 浮层与折叠 | v0.1：`modal-scale` `toast-stack` `accordion-morph`<br>v0.3：`tooltip` `dropdown-menu` `drawer-sheet`<br>v0.4：`popover` `context-menu` `lightbox` `banner` | 弹窗、通知、折叠、气泡、键盘菜单、抽屉、锚定面板、右键菜单、灯箱、可关闭横幅 |
| surface 背景与卡片 | v0.1：`aurora-bg` `spotlight-card` `tilt-card`<br>v0.3：`glow-card` `border-beam` `flip-card`<br>v0.4：`glass-card` `stack-cards` | 背景光晕、聚光、3D 倾斜、跟随光环、光束边框、翻面、毛玻璃、堆叠展开卡片 |

每个组件必交付五件套：`meta.json`（元数据 + 无障碍说明）、`<slug>.css`、`demo.html`（真实可交互）、`<slug>.jsx`（React 薄封装），以及 v0.2 起的 `<slug>.vue` / `<slug>.svelte` 封装。

## 5. 质量门禁（`scripts/check.mjs`，CI 与本地共用）

1. **元数据完整**：name/title/description/category/variants/a11y 必填，slug 与目录名一致。
2. **令牌合规**：CSS 中不允许出现裸的 `\d+m?s` 时长与 `cubic-bezier(` 字面量（注释与令牌定义除外）。
3. **降级守卫**：CSS 必须包含 `prefers-reduced-motion: reduce` 块。
4. **体积预算**：单组件 CSS gzip ≤ 1.5 KB，JSX ≤ 1.5 KB；超限直接失败。
5. **交互可达**：交互组件（含 `cursor: pointer`）必须有 `:focus-visible` / `:focus-within`，禁止 `outline: none` 无替代；demo 需有 landmark 或 ARIA 语义。
6. **文档产物齐全**：构建后每个组件在 `apps/docs/components/`、`demos/`、`r/` 均有产物。

## 6. 里程碑

- **M0 脚手架 + 令牌**：仓库骨架、tokens.json、三份产物、reduced-motion 降级链。
- **M1 前三个组件跑通全链路**：css / demo / jsx / meta → 文档详情页 → registry JSON → CLI 安装。
- **M2 补齐 13 个组件**，全部过门禁。
- **M3 文档站成形**：首页、搜索（⌘K）、明暗主题、预览工具栏（重播 / 减弱动效）、令牌 Playground、llms.txt、SKILL.md。
- **M4 浏览器实测**：Chromium 截图核对明暗两套主题与每个组件的关键帧状态，修视觉缺陷。

## 7. 验收标准

- `npm run build && npm run check` 全绿，输出 13 个组件的产物与统计表。
- 首页与 13 个详情页在 `file://` 与本地 HTTP 下都可打开：主题切换、搜索、代码标签、复制按钮、预览重播均工作。
- 任一组件 CSS 独立复制进空白 HTML（只带 `tokens.css`）即可工作——这是「框架无关」的硬标准。
- `node packages/cli/bin/vela.mjs add toggle-switch --dir /tmp/x` 能落盘并可被直接引入。

## 8. 风险与取舍

- **纯 CSS 动效的表达力边界**：3D 倾斜、指针聚光需要几行 JS；约定「JS 只做状态与坐标，不做动画曲线」，动画仍交给 CSS transition。
- **静态站没有 SSR/SEO 后端**：用预生成静态页 + 内联索引替代；后续可平滑迁到 Astro。
- **单页 iframe 预览在 file:// 下受同源策略限制**：主题/动效切换改用 `postMessage`，并对 `file:` 协议降级为 URL 参数重载。
- **命名占用风险**：`Vela` 为暂定名，仓库路径与 npm scope 均可一键替换（集中在 `package.json` 与 `scripts/build-site.mjs` 顶部常量）。


## 9. 交付状态（v0.1 已完成）

- 13 个组件全部通过 `npm run check`，CSS 合计 10.7 KB（gzip），单件最大 1130 B，运行时依赖 0。
- 文档站 15 个页面 + 13 个独立预览页 + `r/*.json`（含 `tokens.css` / `index.json`）+ `llms.txt` 均已生成。
- CLI `list / search / add / tokens` 实测可用；`add toggle-switch` 落盘后仅带 `tokens.css` 即可独立运行（已用 Chromium 验证）。
- 已用 Chromium 逐页核对明/暗主题、弹窗、通知堆叠、输入校验、标签滑动、数字滚动、Playground 令牌联动与 ⌘K 搜索。
- 遗留：Vue/Svelte 封装、视觉回归基线、Pro 层尚未开始（见 README 路线图）。


## 10. v0.2 增量（M5）

- **Vue 3 / Svelte 5 封装**：13 × 2 个封装，Vue 用 `<script setup>` + `defineProps/defineEmits`（`v-model:checked` 可用），Svelte 用 runes（`$props/$state/$derived/$effect`，回调 props）。全部经 `@vue/compiler-sfc` / `svelte/compiler` 编译，Svelte 零告警。
- **文档站**：详情页代码标签扩为 CSS / HTML / React / Vue / Svelte 五段；规格栏显示 React、Vue、Svelte gzip；registry item 增加 `meta.frameworks` 与 `meta.wrappers`（不塞进 `files`，避免污染 shadcn/React 安装）。
- **CLI**：`--framework react|vue|svelte|css|all`，远程 registry 指向 GitHub Pages。
- **跨框架冒烟**：`tests/frameworks` 用 Vite 构建 13 个组件的 Vue/Svelte 页面，`scripts/framework-check.mjs` 用 Playwright 驱动 30 项真实交互断言。
- **视觉回归**：`scripts/visual.mjs` 输出 13 组件 × 3 模式（light / dark / reduced-motion）共 39 张基线；无限动画暂停在固定 600ms；字形由测试锁定 Noto CJK、Chromium 版本随 `package-lock` 固定；超 0.2% 阈值失败并写 diff 图。（CI 对齐经过见 §11.1）
- **贡献流程**：issue 模板（组件提案 / Bug）、PR 模板、审核 SLA、贡献者墙 `CONTRIBUTORS.md`。
- **CI**：`verify`（build + 8 道门禁）、`frameworks`（Chromium 交互）、`visual`（截图比对，失败上传 diff）。
- 版本 `0.2.0`；运行时依赖仍为 0，开发依赖仅用于编译校验与测试。


## 11. 遗留问题与下一步（v0.3）

### 11.1 P0 · CI `visual` job 在 Linux 上失败（已修复，`a6bfe64`）

**结果**：CI #6 三个 job（`verify` / `frameworks` / `visual`）全部 success；39 张 Linux 基线由 `ubuntu-24.04` + `fonts-noto-cjk` + playwright 自带 Chromium 1260 生成，本机连跑两次 0 px。

**当时的症状**：本机（macOS）39 张基线连跑两次 0 漂移；GitHub Actions 上 `verify` / `frameworks` 全绿，`visual` 红 —— 39 张里 24 张超 0.2% 阈值：`shimmer-text` 3.0%，`spotlight-card` / `tilt-card` 0.6%，`toggle-switch` / `tabs-slide` 0.2–0.3%；`text-reveal` / `toast-stack` / `modal-scale` 为 0 差异。

**根因**：基线在 macOS 生成（SF Pro / PingFang + macOS 栅格化），CI 是 Ubuntu + Noto CJK；且 `demo.css` 字体栈以 `ui-sans-serif, system-ui, …` 开头、`digit-roll.css` 内部也写 `system-ui`，该关键字在不同 Linux 镜像分别解析到 Noto Sans 与 DejaVu Sans → 同一份文案字宽不同，像素差测到的是 fontconfig 而不是组件 CSS。

**已排除的路**：
- 在 macOS 反复重生基线 —— 生成端环境不对，重跑无意义。
- 把阈值提到 3% 以上 —— 会掩盖真实回归，`shimmer-text` 正贴着阈值边缘。
- 在 Docker 里生成 —— 本沙箱 `/var/lib/docker` 是 9.8 GB 的 vfs 挂载，拉下 `mcr.microsoft.com/playwright:v1.66.1-noble` 后 `docker run` 报 `no space left on device`。

**落地修法**：
1. `scripts/visual.mjs` 的 `capture()`：`goto` 后 `page.addStyleTag` 注入 `FONT_LOCK` —— `body, body * { font-family: 'Noto Sans CJK SC', sans-serif !important }`，`body .demo-note { font-family: 'Noto Sans Mono CJK SC', monospace !important }`。仅测试注入，不改组件与站点样式。
2. 同文件浏览器选择：`chromium.executablePath()` 存在即用 playwright-core 自带 Chromium（build 由 `package-lock.json` 固定），`CHROME_PATH` 只作显式覆盖，系统 Chrome 仅在未下载浏览器时兜底并打警告。本地首次需 `npx playwright-core install chromium`。
3. `.github/workflows/ci.yml` 的 `visual` job：`runs-on: ubuntu-24.04`，`npx playwright-core install --with-deps chromium`（缓存 `~/.cache/ms-playwright`）+ `fonts-noto-cjk`，去掉 `CHROME_PATH`。
4. 在 Linux 环境 `npm run visual:update` 重生 39 张基线 → `npm run visual` 连跑两次确认 0 px → 推送看 CI；同步更新 `CONTRIBUTING.md` 的本地流程。

### 11.2 待办清单

| 优先级 | 事项 | 状态 / 说明 |
|---|---|---|
| P0 | 上述 visual CI 对齐 | ✅ 已完成（`a6bfe64`，CI #6 全绿） |
| P2 | 组件扩充（13 → 27 → 41） | ✅ 已完成（v0.3 见 §12，v0.4 见 §13） |
| P1 | npm 发布 `@vela-ui/cli` + 自定义域名 | 代码与 `npm pack` 已就绪，缺 npm token / DNS |
| P1 | 端到端验证 `npx shadcn@latest add https://qqq80.github.io/vela-ui/r/<slug>.json` | 协议兼容，尚未实跑 |
| P2 | Pro 层：整页 blocks 与模板 | 见 README 路线图 |
| P2 | 文档站迁 Astro（可选） | 解决静态站无 SSR/SEO；非必须 |
| P2 | 跑通首个外部贡献流程 | 提案 → 审核 → 合并 → 上贡献者墙 |

## 12. v0.3 增量：组件扩充 13 → 27

- **新增 14 个组件**（micro / text / overlay / surface 各补 3–5 个），全部沿用同一套 token 与门禁：
  - micro：`theme-toggle`、`ripple-button`、`magnetic-button`、`copy-button`
  - text：`typewriter`、`text-scramble`、`word-rotate`、`marquee`
  - overlay：`tooltip`、`dropdown-menu`、`drawer-sheet`
  - surface：`glow-card`、`border-beam`、`flip-card`
- **每件仍是五件套**：meta / CSS / demo / React / Vue / Svelte，CSS 单件 gzip ≤ 1165 B，总 CSS 21.0 KB（gzip），三种封装合计 45.4 KB（gzip），运行时依赖 0。
- **跨框架冒烟扩到 52 项**：27 组件 × Vue/Svelte 双框架挂载 + 新组件真实交互（水波纹落点、`--mx` 跟随、复制态回落、打字机完成、噪声解码、菜单键盘导航与焦点归还、抽屉 Esc 卸载、翻面 `matrix3d` 等）。
- **视觉基线 39 → 81 张**：仍为 Linux + Noto CJK + 固定 Chromium 生成，连跑两次 0 px。
- **实现要点**：
  - `border-beam` 用 `@property --v-beam-angle` 注册角度，`conic-gradient` 沿边框旋转（`--v-dur-4 × 6`）。
  - `glow-card` 用 `::before` 的 1px 边框 + `mask-composite` 裁出光环，`::after` 做内发光，均由 `--mx/--my` 驱动。
  - `marquee` 复制一份 `v-marquee__group` 平移 `-50%` 实现无缝，悬停暂停，`mask-image` 边缘渐隐。
  - `dropdown-menu` 键盘逻辑挂在 trigger 与 list 上（避免非交互容器绑定事件的无障碍告警），`tabindex="-1"` 让 focus 可进菜单。
  - `copy-button` 先同步置 `data-copied` 再异步写剪贴板，避免 headless / 无权限环境卡住反馈态。
  - `flip-card` 用 `:focus` 而非 `:focus-visible`，鼠标点击同样翻面；`width: 300px; max-width: 100%` 防 flex 压缩。
- **文档同步**：README 组件目录与统计、SKILL.md 组件清单、本文件 §4。」


## 13. v0.4 增量：组件扩充 27 → 41

- **新增 14 个组件**（micro 4 / text 4 / overlay 4 / surface 2），全部遵守令牌、降级守卫、focus-visible、体积预算与五件套约定：
  - micro：`like-button`、`rating-stars`、`segmented-control`、`pin-input`
  - text：`gradient-text`、`count-up`、`split-text`、`highlight-marker`
  - overlay：`popover`、`context-menu`、`lightbox`、`banner`
  - surface：`glass-card`、`stack-cards`
- **质量数据**：41 个组件 CSS 合计 30.2 KB（gzip）、三种封装合计 71.2 KB（gzip），单件 CSS 最大 1165 B，CSS / 封装预算 1536 B 均未逼近；`npm run check` 0 error 0 warning。
- **跨框架冒烟 74 项**：新增喜欢计数、星级键盘、分段滑块、验证码自动跳格与完成、文本特效渲染、数字达到目标、气泡 Esc 还焦点、右键菜单、灯箱原生 dialog、横幅收起、玻璃卡与堆叠卡片展开。
- **视觉基线 123 张**：41 × light / dark / reduced-motion，Linux + Noto CJK + 固定 Chromium 生成后连跑两次 0 px。
- **可访问性要点**：
  - `rating-stars` 用 radiogroup / radio + roving tabindex，方向键与 Home/End 改值并移动焦点。
  - `segmented-control` 同样用 radiogroup 语义，指示条坐标由 JS 写入 `--x / --w`。
  - `lightbox` 用原生 `<dialog>` + `showModal()`，焦点圈定、Esc 与焦点归还交给浏览器。
  - `context-menu` 支持右键、ContextMenu 键与 Shift+F10，位置按容器尺寸收敛；Esc 还焦点。
  - `popover` 打开时聚焦面板，Esc / 外部点击关闭并把焦点还给触发按钮。
  - `count-up` 从 `--v-dur-3` 令牌读取时长，减弱动效时直接显示终值。
  - `split-text` 装饰单元 aria-hidden，另附视觉隐藏的完整原文；`gradient-text` 使用 accent-2 / success 两枚在明暗主题都可读的令牌色。
- **测试钩子**：`gradient-text` / `split-text` 等只读组件在框架测试中通过渲染断言覆盖；交互组件均带真实点击 / 键盘断言。
