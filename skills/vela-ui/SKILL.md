---
name: vela-ui
description: Add Vela UI components (framework-agnostic, token-driven CSS motion kit) to a project. Use when the user asks for animated UI components, micro-interactions, text effects, modals, toasts, accordions, spotlight/tilt cards, or wants UI motion driven by CSS custom properties. Includes 88 components across micro-interactions, text effects, form fields, navigation, loading feedback, data display, overlays, cards and WebGL/CSS scene motion (galleries, carousels, poster walls).
---

# Vela UI skill

Vela UI components are plain CSS + a few lines of progressive-enhancement JS, with thin wrappers for React (jsx), Vue 3 (`<script setup>` SFC) and Svelte 5 (runes). **Never invent extra libraries** — the CSS only depends on `vela-tokens.css`.

## How to add a component

1. Pick component names from the catalog below, call the MCP server's `search_components` / `get_component` (run `node packages/mcp/bin/vela-mcp.mjs` from a repo clone), or read `https://qqq80.github.io/vela-ui/r/index.json`.
2. Copy the files from the registry item: `https://qqq80.github.io/vela-ui/r/<name>.json` (or local `apps/docs/r/<name>.json`). Each item embeds `files[].content`.
3. Write them to `vela/<name>/<name>.{css,jsx}` — Vue/Svelte wrappers live in the item's `meta.wrappers.vue` / `meta.wrappers.svelte` (embed their `content` as `vela/<name>/<name>.vue|.svelte`). Motion components also ship a zero-dependency core `vela/<name>/<name>.js` (listed in `files[]` with `target` ending in `/<name>.js`); the wrappers import it, the CLI installs it for every framework.
4. Or just run the CLI with the right framework: `npx @vela-ui/cli add <name>` (React) · `--framework vue` · `--framework svelte` · `--framework css`. Until `@vela-ui/cli` is published to npm, use `node packages/cli/bin/vela.mjs add <name>` from a repo clone.
5. Make sure `vela-tokens.css` (from `/r/tokens.css`) is imported once globally.

## Hard rules

- Import `tokens.css` before any component CSS.
- Never hardcode durations or cubic-bezier values when modifying a component; use `--v-dur-1..4`, `--v-dur-press/fade/bend/stack-close/stack-open/tilt-close/stack-scale/morph`, `--v-ease-out`, `--v-ease-out-quad`, `--v-ease-spring`, `--v-ease-spring-strong`, `--v-ease-spring-soft`, `--v-ease-in-out`, `--v-ease-in`, `--v-stagger`, `--v-dist-*`, `--v-blur-*`, `--v-scale-*`.
- Core `<name>.js` files must stay dependency-free: no `import`, no `require`, no gsap/ogl — WebGL components use raw WebGL2 + rAF tweens, and timers read `--v-dur-*` via `getComputedStyle`.
- Keep the `@media (prefers-reduced-motion: reduce)` guard in every component file.
- Variants are attributes: `data-variant`, `data-size`, `data-state`; theme is `data-theme="light"` on `<html>`; the motion kill-switch is `data-motion="reduce"`.
- JS may set state/coordinates (`--mx`, `--my`, `--rx`, `--ry`, `--d`, `--x`, `--w`), but animation curves stay in CSS.
- Every clickable piece needs three states — `:hover`, `:active` (press) and `:focus-visible` / `:focus-within`; inputs need hover + focus. Press is a scale (`--v-scale-1|2`), a squish or a deeper fill — never a glow.
- `transition` never uses `linear`; `linear` is only for looping animations and discrete `visibility` / `display` steps.
- Read `DESIGN.md` / `/design.html` before inventing a style: atmosphere, colour roles, motion decision table and anti-patterns are written there.
- Empty states use `empty-state` (art + one reason + one optional action) — never a bare 「暂无数据」.
- Quantity tuning uses `number-stepper` (−/+ around an editable value, clamped to `[min, max]`); multi-step progress uses `stepper-flow`.
- Form fields: single-line text uses `text-field`, multi-line uses `textarea-field`, dropdown choice uses `select-field`, radio / checkbox sets use `choice-group`, dates use `date-picker`, field-level validation uses `form-field`. Destructive confirms use `confirm-dialog`; status labels use `badge`.
- Navigation & layout: top navigation uses `navbar`, collapsible side navigation uses `sidebar`, horizontal app menus use `menubar`, dividers use `separator`, bounded scrolling panels use `scroll-area`, split panes use `resizable`. Tabular data uses `data-table`, hierarchies use `tree`, user avatars use `avatar`, loading indicators use `spinner`, command menus use `command-palette`, hover details use `hover-card`.

## Catalog (88)

micro: toggle-switch · check-draw · input-feedback · tabs-slide · theme-toggle · ripple-button · magnetic-button · copy-button · like-button · rating-stars · segmented-control · pin-input · text-field · select-field · choice-group · textarea-field · slider-range · number-stepper · badge · pagination-bar · breadcrumb-trail · stepper-flow · progress-meter · loading-button · file-drop · dock · shimmer-button · date-picker · spinner · separator · form-field
text: text-reveal · shimmer-text · digit-roll · typewriter · text-scramble · word-rotate · marquee · gradient-text · count-up · split-text · highlight-marker · blur-text
overlay: modal-scale · toast-stack · accordion-morph · tooltip · dropdown-menu · drawer-sheet · popover · context-menu · lightbox · banner · confirm-dialog · sheet-bottom · scroll-progress · command-palette · hover-card · menubar
surface: aurora-bg · spotlight-card · tilt-card · glow-card · border-beam · flip-card · glass-card · stack-cards · skeleton-loader · avatar-stack · timeline-rail · animated-list · bento-grid · empty-state · data-table · navbar · sidebar · avatar · scroll-area · tree · resizable
motion: tilt-gallery · scroll-stack · depth-carousel · flying-posters · morph-slider · circular-gallery · orbiting-circles · meteors

## Blocks (6)

Scene sections composed from the components above (no framework wrappers — paste the HTML fragment, then load the block CSS and optional JS): `pricing-card` · `settings-panel` · `notification-center` · `auth-screen` · `metrics-hero` · `media-gallery`. Registry items live at `https://qqq80.github.io/vela-ui/r/blocks/<name>.json` (`type: "registry:block"`, `registryDependencies` point at the component items); install a block with all its component dependencies via `npx @vela-ui/cli add --block <name>`.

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

Requires Vue 3.3+ or Svelte 5 (runes). Callback props in Svelte: `onchange`, `onclick`, `onclose`, `onsubmit`, `onselect`, `oncopied`, `ondone`, `onconfirm`, `oncomplete`, `onopenchange`, `ondismiss`, `onaction`, `onsecondary`.

Design language: `https://qqq80.github.io/vela-ui/design.html` · per-component docs: `https://qqq80.github.io/vela-ui/components/<name>.html` · machine index: `https://qqq80.github.io/vela-ui/llms.txt`.
