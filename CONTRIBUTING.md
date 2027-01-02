# 贡献指南

感谢愿意往 Vela UI 加一个组件。我们的原则很简单：**少而精，先把规则守住再加数量**。

## 新增一个组件需要 6 个文件

在 `registry/<slug>/` 下：

```
meta.json        元数据（必填字段见下）
<slug>.css       组件样式：只允许消费 --v-* 令牌
demo.html        独立可交互预览页
<slug>.jsx       React 薄封装，import './<slug>.css'
<slug>.vue       Vue 3 `<script setup>` 单文件组件
<slug>.svelte    Svelte 5 runes 组件
```

三个封装共用同一份 CSS 与同一套 `v-*` 类名，行为必须一致；`npm run test:frameworks` 会在真实浏览器里逐个点过去。

### 1. `meta.json`

```json
{
  "name": "my-component",
  "title": "My Component",
  "titleZh": "中文名",
  "category": "micro | text | overlay | surface",
  "order": 30,
  "description": "中文说明：做什么、适合什么场景",
  "descriptionEn": "One-line English description.",
  "variants": ["default"],
  "deps": [],
  "tags": ["form", "pointer"],
  "a11y": "无障碍说明：语义、键盘、焦点、降级",
  "frameworks": ["react", "vue", "svelte"],
  "previewHeight": 320
}
```

### 2. CSS 约定

- 类名统一 `v-` 前缀，BEM 风格：`.v-block__elem--mod`；状态与变体走属性：`data-variant` / `data-size` / `data-state`。
- **禁止裸时长与曲线**：只能写 `var(--v-dur-3)`、`var(--v-ease-spring)`、`calc(var(--v-dur-4) * 5)` 这类；
  需要新的节奏先加令牌到 `packages/tokens/tokens.json`，再在组件里用。
- 文件末尾必须有：

  ```css
  @media (prefers-reduced-motion: reduce) {
    .v-my-component,
    .v-my-component__part {
      transition-duration: 1ms;
    }
  }
  ```

- 交互元素必须有 `:focus-visible`（或容器 `:focus-within`）可见焦点；禁止无替代的 `outline: none`。
- 颜色只用令牌；不要为暗色写死白、为亮色写死黑。
- JS 只负责状态与坐标（写 `--mx` / `--ry` / `--d` 这类变量），动画曲线留给 CSS。
- 体积预算：CSS gzip ≤ 1.5 KB，每个封装 gzip ≤ 1.5 KB。

### 3. `demo.html`

- 必须链接 `./vela-tokens.css`、`./demo.css`、`./<slug>.css` 并引入 `./bridge.js`。
- 使用真实可交互的文案，页面具备 heading / label / aria 语义。
- 把「重播」等仅用于演示的按钮使用 `.demo-btn`，不要混进组件 CSS。

### 4. `<slug>.jsx`

- 默认导出，`import './<slug>.css'`，不引入额外依赖。
- 受控/非受控（`value` + `defaultValue`）都要兼容；透传 `onChange` 等回调。
- 用 `className`，不要 `class=`。

### 5. `<slug>.vue`

- Vue 3 `<script setup>`；`defineProps` + `defineEmits`，`v-model` 可用的字段同时 `emit('update:x')`。
- CSS 在 `<script setup>` 里 `import './<slug>.css'`，不要写进 `<style>` 内联一份。
- 需要唯一 id 时用 `Math.random()` 生成前缀，避免同页多实例冲突；不使用 `useId()` 以便兼容 3.x 旧版本。
- 运行时只依赖 `vue`；不要引入 VueUse 等额外库。

### 6. `<slug>.svelte`

- Svelte 5 **runes 语法**：`$props()` / `$state()` / `$derived()` / `$effect()`；内容用 `children` snippet（`{@render children?.()}`）。
- 回调用 props 传递（`onclick` / `onchange` / `onclose`），不要用 `createEventDispatcher`。
- 编译必须 0 warning：`npm run check` 会把任何 Svelte warning 列为告警并展示。

## 本地流程

```bash
npm ci                                  # 只需一次：开发依赖（Vue/Svelte 编译器、playwright-core、pixelmatch）
npx playwright-core install chromium    # 只需一次：与 package-lock 锁定的 Chromium（基线就是它渲染的）
npm run verify                          # build + 全部质量门禁（含 check:taste）
npm run test:frameworks                 # Vite 构建 Vue/Svelte 测试页，Chromium 里真实点击
npm run visual                          # 全部截图与基线比对（282 张）
npm run visual:update                   # 视觉有意变更时更新基线（务必检查 diff 图）
npm run dev                             # 打开本地文档站检查明/暗两套主题
```

> **视觉回归的可复现性**：`scripts/visual.mjs` 用 `playwright-core` 自带的 Chromium（版本随 `package-lock.json` 固定），并在截图前把字形锁定为 **Noto Sans CJK SC**（`FONT_LOCK`）—— 否则 `system-ui` 会在 macOS 解析到 SF Pro、在 CI 解析到 DejaVu Sans，像素差测到的是 fontconfig 而不是我们的 CSS。CI 的 `visual` job 固定跑在 `ubuntu-24.04` + `fonts-noto-cjk`，基线与它对齐；Linux 之外生成的基线可能有亚像素级差异，请以 CI 的 diff 图为准。

> **运行时零依赖**依然成立：`npm run build` 只用 Node 标准库。`devDependencies` 仅服务于编译校验、跨框架交互测试与视觉回归。

检查清单（与 CI 一致）：

- [ ] `npm run verify` 全绿
- [ ] `npm run test:frameworks` 全绿
- [ ] 视觉变化已审阅（`npm run visual` 或 `visual:update` 后的 diff 图）
- [ ] 明 / 暗主题下预览正常
- [ ] Tab 键可完成全部操作，焦点可见
- [ ] 系统开启「减弱动效」后无位移动画
- [ ] 组件 CSS 只带 `tokens.css` 时也能独立工作

## 投稿流程

1. **先开 issue**：用「组件提案」模板（`.github/ISSUE_TEMPLATE/component-proposal.yml`）描述交互、动效预算与无障碍；也可以直接开 Draft PR。
2. **实现**：按上面的 6 个文件补齐，`meta.json` 的 `frameworks` 填 `["react", "vue", "svelte"]`。
3. **提 PR**：标题 `feat(<slug>): 一句话` 或 `fix(<slug>): …`；描述里贴一张预览（GIF 更好），并按 PR 模板勾选清单。
4. **Review**：至少一位维护者按清单 review，CI 全绿后合并（squash merge）。
5. **上墙**：合并后把名字加到 [CONTRIBUTORS.md](./CONTRIBUTORS.md)。

## 审核流程与 SLA

| 阶段 | 时限 |
|---|---|
| 首个响应（issue 或 PR 留言） | **3 个工作日**内 |
| 提案结论（接受 / 修改后接受 / 暂缓） | **7 天**内给出明确结论与理由 |
| 代码 review 轮次 | 每轮 **5 个工作日**内给意见；修改后一般 48 小时内复审 |
| 合并后进入文档站 | 合并即触发 Pages 部署，约 2 分钟 |

会被直接要求修改或暂缓的情况：

- 引入新的运行时依赖，或为了一个效果塞进整套 3D / 物理库；
- 写死时长、曲线、颜色，或缺少 `prefers-reduced-motion` 守卫；
- 键盘不可用、焦点不可见，或只用颜色表达状态；
- 复制其他组件库（含其 Pro 内容）的源码——**只接受原创实现**；
- 单个封装超过 1.5 KB gzip 且没有合理说明。

## 工程踩坑与约定

真实踩过的雷（跨项目通用的已提炼进 soft-card 规范的 `references/pitfalls.md`）：

- **三端无障碍语义一致**：Svelte 编译器 a11y 检查不接受某个 `role` 时，不要一删了之——三端（React / Vue / Svelte）一起补，`check.mjs` 会逐组件比对 `aria-*` / `role` 集合。
- **控件属性避开令牌选择器**：`data-preset` / `data-accent` / `data-theme` / `data-motion-preset` 已被令牌与预设选择器占用；预览页或 demo 里按钮自身的状态计数请用独立命名空间（如 `data-color` / `data-pz-accent`），否则按钮会被预设 CSS 套上整套令牌（`presets.html` 真实踩过：浅色下卡片发黑）。
- **测试里弹层用关闭态挂载**：`sheet-bottom` 等 `position: fixed` 遮罩打开时会拦截所有点击，harness 里一律 `open=false` 挂载并断言状态。
- **视觉基线与冻结帧**：装饰动效要保证任意截屏时刻都有可见主体留在容器内（`meteors` 曾飞出 `overflow: hidden` 导致冻结帧空白）；入场错峰系数不要超过截屏等待窗口（`animated-list` / `blur-text` 曾因此测到中间态）。视觉回归对无限动画统一「暂停在固定时刻」。
- **emoji 不进 demo**：无字体环境会渲染成方框；图标用内联 SVG，或退化为字母 / 数字（`dock`、`orbiting-circles`）。
- **网格子轨道 `min-content` 会撑破视口**：`metrics-hero` / `tabs` / `stack-cards` 曾把 390px 撑出横向滚动；在自有类上加 `contain: inline-size`。
- **scrollable `<pre>` 要能被键盘聚焦**：站点代码块的 `pre` 加 `tabindex="0"`，否则 axe 报 `scrollable-region-focusable`。
- **WebGL 组件测试看环境**：无 GPU 的沙箱会失败（flying-posters / morph-slider / circular-gallery），记为环境限制交有 GPU 的 CI 复核，不要伪装成通过。
- **Svelte 不支持 JSX 自闭合标签**：`<div />` 必须展开为 `<div></div>`。
- **阈值只改 `constraints.json`**：组件体积、区块体积、reduced-motion 上限、a11y 严重度都从根目录 `constraints.json` 读取，改完跑 `npm run check`、`npm run check:blocks`、`npm run test:a11y`。
- **交互三态缺一不可**：`check.mjs` 按 `cursor: pointer` 判可点组件，`:hover`、`:active`、`:focus-visible` / `:focus-within` 少一个就挂；输入型组件（demo 含 `<input>` / `<textarea>` / `<select>`）额外要求悬停与焦点。只改颜色 / 描边 / 透明底，按压只做 `scale(var(--v-scale-1|2))`、挤压或加深底色，不加发光。
- **`linear` 的合法去处只有两处**：循环 `animation: … linear infinite`，以及 `visibility` / `display` 这类离散过渡（时间轴是「一步」，不是曲线）。门禁逐项检查 `transition`，`context-menu` / `dropdown-menu` / `popover` 里的 `visibility … linear` 属于豁免项。
- **反模式先过脚本**：`npm run check:taste` 扫 `DESIGN.md` § 09 里可机器判定的部分——emoji 图标、占位文案、`transition: all`、纯黑、DESIGN 引用的令牌是否存在、README / `SKILL.md` 的计数与 gzip 汇总、首页 principles 是否还是等宽三列。新增组件后要顺手改 README 的组件目录、计数与 `按开发模块找`，对不上会直接挂。剩下三条只能靠人：一屏一个主 CTA、一屏一个强动效、悬停不冒出控件。
- **磁吸按钮按压别写 `transform`**：`magnetic-button` 的位移由 JS 通过 `--mx / --my` 驱动 `transform`，按压改用独立的 `scale` 属性叠加，互不抢写；reduced-motion 下同时 `transform: none; scale: none`。

## 许可

提交即表示同意以 [MIT](./LICENSE) 许可发布你的贡献；请勿提交来自其他组件库（含其 Pro 内容）的复制代码。
