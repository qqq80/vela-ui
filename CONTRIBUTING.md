# 贡献指南

感谢愿意往 Vela UI 加一个组件。我们的原则很简单：**少而精，先把规则守住再加数量**。

## 新增一个组件需要 4 个文件

在 `registry/<slug>/` 下：

```
meta.json        元数据（必填字段见下）
<slug>.css       组件样式：只允许消费 --v-* 令牌
demo.html        独立可交互预览页
<slug>.jsx       React 薄封装，import './<slug>.css'
```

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
- 体积预算：CSS gzip ≤ 1.5 KB。

### 3. `demo.html`

- 必须链接 `./vela-tokens.css`、`./demo.css`、`./<slug>.css` 并引入 `./bridge.js`。
- 使用真实可交互的文案，页面具备 heading / label / aria 语义。
- 把「重播」等仅用于演示的按钮使用 `.demo-btn`，不要混进组件 CSS。

### 4. `<slug>.jsx`

- 默认导出，`import './<slug>.css'`，不引入额外依赖。
- 受控/非受控（`value` + `defaultValue`）都要兼容；透传 `onChange` 等回调。
- 用 `className`，不要 `class=`。

## 本地流程

```bash
npm run build   # 生成 tokens、文档站、registry
npm run check   # 必须全绿
npm run dev     # 打开本地文档站检查明/暗两套主题
```

检查清单（与 CI 一致）：

- [ ] `npm run check` 全绿
- [ ] 明 / 暗主题下预览正常
- [ ] Tab 键可完成全部操作，焦点可见
- [ ] 系统开启「减弱动效」后无位移动画
- [ ] 组件 CSS 只带 `tokens.css` 时也能独立工作

## 提交 PR

1. 标题格式：`feat(<slug>): 一句话说明` 或 `fix(<slug>): …`
2. 描述里贴一张或一段预览（GIF 更好）
3. 至少一位维护者按上述清单 review 后合并；风格不符或引入额外依赖的提案会被要求修改

## 许可

提交即表示同意以 [MIT](../LICENSE) 许可发布你的贡献；请勿提交来自其他组件库（含其 Pro 内容）的复制代码。
