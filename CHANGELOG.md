# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.10.0] - 2027-01-02

### Added

- **`number-stepper` component** (69th, `micro`): a quantity stepper following soft-card's `.sc-stepper` interaction model — a 48px pill tray with 40px round −/+ buttons (44px hit area) around an editable value. Arrow keys step by `step`, PageUp/PageDown by `step × 10`, Enter or blur commits and clamps to `[min, max]`, buttons disable at the bounds, `role="spinbutton"` value semantics stay in sync. Each committed change also pops the value itself — `is-bump` / `is-bump-down` scale 1.16 → 0.98 → 1 over 220ms with a 2px nudge in the direction of travel (up on increase, down on decrease); reduced-motion removes it. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.

- **`select-field` component** (70th, `micro`): a floating-label dropdown on a native `button[role="combobox"]` + `ul[role="listbox"]` — Arrow keys / Home / End move, Enter commits, Esc closes, first-letter typeahead jumps, `aria-activedescendant` tracks the active option, the chosen option is ticked and focus returns to the trigger. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`choice-group` component** (71st, `micro`): radio and checkbox sets on native inputs inside `fieldset` / `legend` — a spring dot for radios, a drawn tick for checkboxes, hover lights the whole row, hints and per-item disabled states; keyboard behaviour comes straight from the browser. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`textarea-field` component** (72nd, `micro`): multi-line sibling of `text-field` — floating label, grows with content (`field-sizing: content`), live character counter that turns warning-coloured at the limit, error state via `aria-invalid` and `role="alert"`. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`confirm-dialog` component** (73rd, `overlay`): confirmation dialog built on `<dialog>.showModal()` — title, description, cancel / confirm actions and a `danger` tone; the browser supplies the top layer, focus trap and Esc, while `cancel` is forwarded to `onCancel` and backdrop clicks dismiss without confirming. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`badge` component** (74th, `micro`): pill status badge in `neutral` / `accent` / `success` / `warning` / `danger` tones with an optional status dot; surfaces and borders are mixed from semantic colours so both themes stay readable. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`data-table` component** (75th, `surface`): a sortable, selectable native table — header sort buttons carry `aria-sort` with a flipping arrow, selected rows light up, select-all tracks the indeterminate half state, empty data lands in the body with an explanation, and wide tables scroll inside a focusable region. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`date-picker` component** (76th, `micro`): floating-label date input with a Gregorian month grid — type `YYYY-MM-DD` directly or click the calendar icon, page through months, `min` / `max` disable out-of-range days, today carries `aria-current="date"` and the picked day `aria-pressed`, Enter commits and Esc closes. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`command-palette` component** (77th, `overlay`): ⌘K style palette on native `<dialog>.showModal()` — search filters grouped commands live, ↑↓ / Home / End move the active option tracked by `aria-activedescendant`, Enter runs, Esc closes and focus returns, kbd hints on each row. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`navbar` component** (78th, `surface`): pill top navigation with brand mark, link group (`aria-current="page"` plus accent dot) and one primary action; under 620px it collapses into a menu button with a dropdown panel, `data-sticky` pins it. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`sidebar` component** (79th, `surface`): collapsible side navigation (236px ↔ 68px) with section labels and an accent bar on the current item; collapsed labels stay available to screen readers and section headings turn into hairlines. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`spinner` component** (80th, `micro`): three-size ring loading indicator (`sm` / `md` / `lg`), a border-coloured track with an accent arc that spins and stretches; `role="status"` with a visually hidden label, accent / muted tones. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`avatar` component** (81st, `surface`): single user avatar falling back to initials when the image is missing or fails; `sm` / `md` / `lg`, circle or rounded square, optional presence dot (`online` / `busy` / `away` / `offline`), `role="img"` with an accessible name. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`hover-card` component** (82nd, `overlay`): hover / focus rich card with a button trigger wired by `aria-describedby`, title, description and footer; top and bottom placements with a flipping arrow, closes on leave or blur and honours `data-open`. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`separator` component** (83rd, `micro`): horizontal / vertical divider fading to transparent at both ends, optional centre label, `role="separator"` with `aria-orientation` and `aria-valuenow` when given. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`scroll-area` component** (84th, `surface`): bounded scrolling panel (212px max height) with thin rounded scrollbars tinted from the accent; focusable `role="region"` so arrow keys and PageDown scroll it. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`form-field` component** (85th, `micro`): field-level validation wrapper — label row with required marker, input, and hint or error underneath (`aria-invalid`, `aria-describedby`, `aria-live` switching to assertive on error). React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`menubar` component** (86th, `overlay`): desktop menu bar — triggers are `role="menuitem"` with `aria-haspopup="menu"`, the list is `role="menu"` tracked by `aria-activedescendant`; ← → switch menus, ↑↓ / Home / End move, Enter activates, Esc returns focus. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`tree` component** (87th, `surface`): file tree / hierarchy list — rotating chevrons, indentation via `--depth`, `role="tree"` / `treeitem` with `aria-level` and `aria-expanded`; ↑↓ move, → expands or enters children, ← collapses or goes to the parent. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- **`resizable` component** (88th, `surface`): two-pane split view — dragging the handle (pointer capture) resizes within `min` / `max`, arrow keys nudge by 2 with Home / End snapping to bounds; the handle is a `role="separator"` with `aria-valuenow` / `aria-valuemin` / `aria-valuemax`. React / Vue 3 / Svelte 5 wrappers, demo, 3 visual baselines.
- Test/docs sync: framework assertions 171 → 213, visual baselines 240 → 282, a11y scan pages 17 → 31; `check.mjs` gains a working `wrapperGzip` budget (component-level `meta.budget.wrapper` was previously ignored); README / SKILL / workflows / CONTRIBUTING counts updated.
- Test/docs sync: framework assertions 156 → 171, visual baselines 225 → 240, a11y scan pages 12 → 17, docs string-token highlight contrast fixed in light theme.

### Fixed

- **`count-up` / `digit-roll` opened on a negative number**: the rAF tick computed `t = (now - start) / duration` with only an upper clamp, and a frame's timestamp can precede the `performance.now()` captured just before scheduling it — so the first frame had `t < 0`, the cubic ease went negative and the counter started below `from` (a large target like 9,999,999 first flashed −9999999). Progress is now clamped to `[0, 1]` in the React / Vue / Svelte wrappers and the `count-up` demo; `check.mjs` rule 9 also rejects unclamped `Math.min(1, (now - …))` in JSX / Vue / Svelte / core JS / demo HTML.

### Changed

- Version 0.10.0 across `package.json`, CLI, MCP package, `constraints.json` and `DESIGN.md`; `scripts/cli-check.mjs` now derives the expected CLI version from `package.json` instead of a hard-coded literal.

## [0.9.0] - 2027-01-02

### Added

- **Design language** `DESIGN.md`: the canonical written spec — four tone knobs (Creativity 6 / Density 4 / Variance 6 / Motion 4), atmosphere, colour roles, typography discipline, surfaces & elevation, interaction states, layout rules, motion decision table and an anti-pattern checklist. Rendered to the docs site at `/design.html` straight from the file (`build-site.mjs › designPage` + a tiny Markdown subset renderer), linked from nav, footer, `llms.txt` and `sitemap.xml`.
- **Interaction states everywhere**: every clickable component now has a hover and a press response — hover on `toggle-switch`, `theme-toggle`, `check-draw`, `slider-range`, `text-field`; press on `accordion-morph`, `banner`, `circular-gallery`, `context-menu`, `dock`, `dropdown-menu`, `file-drop`, `lightbox`, `magnetic-button`, `popover`, `rating-stars`, `segmented-control`, `stack-cards`, `tabs-slide`, `theme-toggle`, `toast-stack`, `tooltip` (scale, squish or a deeper fill only; no glow).
- **Three new quality gates** in `scripts/check.mjs`: interactive components (`cursor: pointer`) must declare `:hover` and `:active`; input-shaped components must declare hover + focus; `transition` may not use `linear` on visible properties (looping `animation` and discrete `visibility` / `display` stay allowed).
- **`empty-state` component** (68th, `surface`): the three-part empty state from DESIGN.md § 08 — CSS-drawn art (dashed slot + ghost card + tone badge), one reason line, one optional action — in `default` / `search` / `error` tones. Staggered 4-beat entrance (70ms apart), disabled-aware buttons, React / Vue 3 / Svelte 5 wrappers, 3 visual baselines.
- **Home page principles as a bento**: one lead card spanning two rows (token readout pulled straight from built `tokens.css`, link to `/design.html`) next to two stacked cards — replaces the three equal columns DESIGN.md § 06 forbids.
- **Taste audit** `scripts/check-taste.mjs` (`npm run check:taste`): eight rules covering the machine-checkable half of the anti-pattern list — no emoji icons, no placeholder copy, no `transition: all`, no pure black colour, every `--v-*` token quoted in `DESIGN.md` exists in `tokens.css`, README / `SKILL.md` / workflow counts and gzip totals match the repo on disk, and the home principles block stays a bento. Wired into `npm run verify` and CI.

### Changed

- `magnetic-button` press uses the standalone `scale` property so it stacks on the JS-driven `translate` without fighting `transform`.
- Reduced-motion guards extend to the new press transforms (`dock`, `file-drop`, `rating-stars`, `magnetic-button`).
- Docs a11y scan now covers 11 pages (adds `/design.html`); `npm run verify` now runs 10 component gates plus the taste audit.
- Registry grows to 68 components; `test:frameworks` derives the section count from disk (and exercises `empty-state`), `test:cli` and the MCP `search_components` limit clamp derive their counts too, and the visual suite grows to 222 baselines (74 demos × 3 modes).
- Version 0.9.0 across `package.json`, CLI, MCP package, `constraints.json`.

## [0.8.0] - 2027-01-02

### Added

- **MCP server** `packages/mcp/` (`@vela-ui/mcp`): zero-dependency stdio JSON-RPC server exposing `search_components`, `get_component`, `list_blocks`, `get_block`, `list_presets`, `get_tokens`; `npm run test:mcp` smoke-test covers initialize, tools/list, all six tools and both error branches.
- **Accessibility scanning** `scripts/a11y.mjs`: axe-core over 10 key docs pages × dark/light, run under `prefers-reduced-motion` to avoid flaky entrance-animation contrast reports; reports serious/critical only and diffs against `a11y-baseline.json` (currently 0). Added `npm run test:a11y` and a dedicated CI job.
- **Machine-readable quality bar** `constraints.json`: component/block size budgets, reduced-motion ceiling and a11y thresholds now read from one file by `check.mjs`, `check-blocks.mjs` and `a11y.mjs`.
- `CONTRIBUTING.md › 工程踩坑与约定`: the lessons actually learned (Svelte a11y parity, data-attribute collisions with preset selectors, overlay-in-harness, frozen-frame baselines, `contain: inline-size`, focusable scrollable `<pre>`, WebGL environment limits).

### Fixed

- Preset gallery accent chips: removed `opacity` on the id label so axe `color-contrast` passes in both themes.
- Component detail pages: code panes are now keyboard focusable (`tabindex="0"` on `<pre>`) — fixes axe `scrollable-region-focusable`.
- Removed `opacity` label styling that also affected `presets.html` chips; all 10 scanned pages × 2 themes report 0 serious/critical axe findings.

## [0.7.1] - 2027-01-02

### Added

- Preset gallery page `presets.html` (linked from the site nav, home page band and footer): 3 color palettes × 7 accent presets × 3 motion presets, presented as clickable cards and chips. Selecting any option re-themes the whole page live (`data-preset` / `data-accent` / `data-motion-preset` on `<html>`), updates live token readouts (`--v-bg`, `--v-surface`, `--v-border`, `--v-text`, `--v-accent`, `--v-accent-2`), a motion replay track driven by `--v-dur-4`, and a copy-ready `@import` snippet + CLI command. Supports `?color=&accent=&motion=` deep links and light/dark themes.
- Home page preset band linking to the gallery, plus `/presets.html` in `sitemap.xml` and `llms.txt`.

## [0.7.0] - 2027-01-01

### Added

- Ten new components borrowed from the projects referenced in the README (Magic UI, React Bits, Uiverse, Animata, Aceternity, DawnUI), one or two per everyday module:
  - Actions: `shimmer-button` (Magic UI-style looping shimmer sweep).
  - Navigation / feedback: `dock` (magnifying hover dock, from React Bits / Magic UI / Animata) and `scroll-progress` (page-top reading progress).
  - Data display: `animated-list` (staggered live-feed rows).
  - Overlays: `sheet-bottom` (spring bottom sheet with Esc / scrim / close dismissal, DawnUI pattern).
  - Containers: `bento-grid` (wide / tall / big spans, hover halo).
  - Text: `blur-text` (per-character blur reveal, React Bits pattern).
  - Forms: `file-drop` (drag-lit dropzone listing chosen files, Uiverse pattern).
  - Scene: `orbiting-circles`, `meteors` (ambient motion layers).
- All ten ship with React / Vue 3 / Svelte 5 wrappers, demos, and 30 new visual baselines (219 total).
- Registry grows to 67 components; wrappers and assertions updated accordingly.

## [0.6.1] - 2027-01-01

### Fixed

- Align ARIA / role semantics across React, Vue 3 and Svelte 5 wrappers for `tilt-card`, `drawer-sheet` and `modal-scale`.

### Added

- Quality gate in `check.mjs` asserting identical `aria-*` and `role` attribute sets across all three wrappers for every component.
- 18 block visual baselines (6 blocks × light / dark / reduced-motion), bringing the total to 189; `visual.mjs` now covers block demos by default and supports `--blocks`.
- SEO metadata on every generated page: canonical URL, Open Graph, Twitter card and a shared `og.png`; plus `sitemap.xml` (66 URLs) and `robots.txt`.
- CI: `permissions: contents: read` and `concurrency` to cancel superseded runs.
- Site version now reads from `package.json` instead of a hardcoded constant.

## [0.6.0] - 2027-01-01

### Added

- Ten new components across the five everyday product modules (at least two per module):
  - Form: `text-field` (floating label, error / hint states), `slider-range` (value-filled native range with live readout).
  - Navigation: `pagination-bar` (collapsing pages, `aria-current`), `breadcrumb-trail`, `stepper-flow` (horizontal / vertical).
  - Feedback: `progress-meter` (bar / ring), `skeleton-loader` (shimmer with reduced-motion rest state).
  - Data display: `avatar-stack` (overlap, presence dots, `+N`), `timeline-rail` (current-node halo).
  - Actions: `loading-button` (controlled idle / loading / success states with drawn check).
- All ten ship with React / Vue 3 / Svelte 5 wrappers, standalone demos, three visual baselines each (30 new) and three new cross-framework runtime assertions.
- Registry grows to 57 components; `test:frameworks` now mounts 57 components and runs 138 assertions.

## [0.5.2] - 2026-12-31

### Added

- Blocks: `settings-panel` (tabs-slide · toggle-switch · segmented-control · input-feedback · modal-scale · toast-stack), `notification-center` (popover · check-draw · banner · toast-stack), `media-gallery` (lightbox · context-menu · tilt-card · stack-cards · copy-button). All six planned v0.5 blocks are now in place; browser-tested (61 assertions) across 320/390/768/1280 viewports, reduced-motion and no-JS fallbacks.
- CLI install regression for `vela add --block settings-panel` (pulls 6 component dependencies).

## [0.5.1] - 2026-12-31

### Fixed

- All six motion components (`tilt-gallery`, `scroll-stack`, `depth-carousel`, `flying-posters`, `morph-slider`, `circular-gallery`) drive tweens with `performance.now()` instead of the rAF callback timestamp. In embedded webviews the two clocks can diverge (rAF timestamps may start at boot time), which made `t` never reach 1 and animations run forever — e.g. depth-carousel cycling endlessly after pressing “next”.

## [0.5.0] - 2026-12-31

### Added

- New `motion` category with six scene components, each shipped as a zero-dependency core + React/Vue/Svelte wrappers: `tilt-gallery`, `scroll-stack`, `depth-carousel`, `flying-posters`, `morph-slider`, `circular-gallery`.
- Motion tokens: `--v-dur-press/fade/bend/stack-close/stack-open/tilt-close/stack-scale/morph`, `--v-ease-out-quad`, `--v-ease-spring-strong`, `--v-ease-spring-soft`; crisp/ceremonial presets scale them.
- Blocks layer protocol and first block `pricing-card` (independent `check:blocks` gate, blocks gallery & detail pages, `vela add --block`, `registry:block` items).
- Orthogonal color/motion preset system (color presets × accent presets × motion presets), Figma adapter, `vela init`, playground.
- 18 visual baselines for the motion components (rendered on the CI Linux image).

### Changed

- JS timers in components now read `--v-*` duration tokens; gates enforce token-bound timing.
- Gates tightened: L1 checks cover optional cores, JS tab, `vela/<slug>/<slug>.js` files; CLI installs cores for all frameworks.

## [0.4.0] and earlier

See the repository history and the [Releases](https://github.com/qqq80/vela-ui/releases) page.
