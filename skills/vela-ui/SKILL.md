---
name: vela-ui
description: Add Vela UI components (framework-agnostic, token-driven CSS motion kit) to a project. Use when the user asks for animated UI components, micro-interactions, text effects, modals, toasts, accordions, spotlight/tilt cards, or wants UI motion driven by CSS custom properties. Includes 41 components across micro-interactions, text effects, overlays (tooltip / dropdown / drawer) and cards.
---

# Vela UI skill

Vela UI components are plain CSS + a few lines of progressive-enhancement JS, with thin wrappers for React (jsx), Vue 3 (`<script setup>` SFC) and Svelte 5 (runes). **Never invent extra libraries** — the CSS only depends on `vela-tokens.css`.

## How to add a component

1. Pick component names from the catalog below (or `https://qqq80.github.io/vela-ui/r/index.json`).
2. Copy the files from the registry item: `https://qqq80.github.io/vela-ui/r/<name>.json` (or local `apps/docs/r/<name>.json`). Each item embeds `files[].content`.
3. Write them to `vela/<name>/<name>.{css,jsx}` — Vue/Svelte wrappers live in the item's `meta.wrappers.vue` / `meta.wrappers.svelte` (embed their `content` as `vela/<name>/<name>.vue|.svelte`).
4. Or just run the CLI with the right framework: `npx @vela-ui/cli add <name>` (React) · `--framework vue` · `--framework svelte` · `--framework css`. Until `@vela-ui/cli` is published to npm, use `node packages/cli/bin/vela.mjs add <name>` from a repo clone.
5. Make sure `vela-tokens.css` (from `/r/tokens.css`) is imported once globally.

## Hard rules

- Import `tokens.css` before any component CSS.
- Never hardcode durations or cubic-bezier values when modifying a component; use `--v-dur-1..4`, `--v-ease-out`, `--v-ease-spring`, `--v-stagger`, `--v-dist-*`, `--v-blur-*`, `--v-scale-*`.
- Keep the `@media (prefers-reduced-motion: reduce)` guard in every component file.
- Variants are attributes: `data-variant`, `data-size`, `data-state`; theme is `data-theme="light"` on `<html>`; the motion kill-switch is `data-motion="reduce"`.
- JS may set state/coordinates (`--mx`, `--my`, `--rx`, `--ry`, `--d`, `--x`, `--w`), but animation curves stay in CSS.

## Catalog (41)

micro: toggle-switch · check-draw · input-feedback · tabs-slide · theme-toggle · ripple-button · magnetic-button · copy-button · like-button · rating-stars · segmented-control · pin-input
text: text-reveal · shimmer-text · digit-roll · typewriter · text-scramble · word-rotate · marquee · gradient-text · count-up · split-text · highlight-marker
overlay: modal-scale · toast-stack · accordion-morph · tooltip · dropdown-menu · drawer-sheet · popover · context-menu · lightbox · banner
surface: aurora-bg · spotlight-card · tilt-card · glow-card · border-beam · flip-card · glass-card · stack-cards

## Typical React usage

```jsx
import './vela/vela-tokens.css';
import ToggleSwitch from './vela/toggle-switch/toggle-switch.jsx';

<ToggleSwitch label="无损解码" defaultChecked />
```

## Typical Vue / Svelte usage

```vue
<script setup>
import ToggleSwitch from './vela/toggle-switch/toggle-switch.vue';
</script>
<ToggleSwitch label="无损解码" default-checked />
```

```svelte
<script>
  import ToggleSwitch from './vela/toggle-switch/toggle-switch.svelte';
</script>
<ToggleSwitch label="无损解码" defaultChecked />
```

Requires Vue 3.3+ or Svelte 5 (runes). Callback props in Svelte: `onchange`, `onclick`, `onclose`, `onsubmit`, `onselect`, `oncopied`, `ondone`, `onconfirm`, `oncomplete`, `onopenchange`, `ondismiss`.

Full docs per component: `https://qqq80.github.io/vela-ui/components/<name>.html` · machine index: `https://qqq80.github.io/vela-ui/llms.txt`.
