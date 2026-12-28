<script>
  import ToggleSwitch from '../../registry/toggle-switch/toggle-switch.svelte';
  import CheckDraw from '../../registry/check-draw/check-draw.svelte';
  import InputFeedback from '../../registry/input-feedback/input-feedback.svelte';
  import TabsSlide from '../../registry/tabs-slide/tabs-slide.svelte';
  import TextReveal from '../../registry/text-reveal/text-reveal.svelte';
  import ShimmerText from '../../registry/shimmer-text/shimmer-text.svelte';
  import DigitRoll from '../../registry/digit-roll/digit-roll.svelte';
  import ModalScale from '../../registry/modal-scale/modal-scale.svelte';
  import ToastStack from '../../registry/toast-stack/toast-stack.svelte';
  import AccordionMorph from '../../registry/accordion-morph/accordion-morph.svelte';
  import AuroraBackground from '../../registry/aurora-bg/aurora-bg.svelte';
  import SpotlightCard from '../../registry/spotlight-card/spotlight-card.svelte';
  import TiltCard from '../../registry/tilt-card/tilt-card.svelte';
  import ThemeToggle from '../../registry/theme-toggle/theme-toggle.svelte';
  import RippleButton from '../../registry/ripple-button/ripple-button.svelte';
  import MagneticButton from '../../registry/magnetic-button/magnetic-button.svelte';
  import CopyButton from '../../registry/copy-button/copy-button.svelte';
  import Typewriter from '../../registry/typewriter/typewriter.svelte';
  import TextScramble from '../../registry/text-scramble/text-scramble.svelte';
  import WordRotate from '../../registry/word-rotate/word-rotate.svelte';
  import Marquee from '../../registry/marquee/marquee.svelte';
  import Tooltip from '../../registry/tooltip/tooltip.svelte';
  import DropdownMenu from '../../registry/dropdown-menu/dropdown-menu.svelte';
  import DrawerSheet from '../../registry/drawer-sheet/drawer-sheet.svelte';
  import GlowCard from '../../registry/glow-card/glow-card.svelte';
  import BorderBeam from '../../registry/border-beam/border-beam.svelte';
  import FlipCard from '../../registry/flip-card/flip-card.svelte';

  let checked = $state(false);
  let modal = $state(false);
  let count = $state(12);
  let toasts = $state();
  let theme = $state(false);
  let drawer = $state(false);

  const tabs = [
    { label: '概览', content: '第一页' },
    { label: '价格', content: '第二页' },
  ];
  const items = [
    { title: '问题一', content: '回答一' },
    { title: '问题二', content: '回答二' },
  ];
  const menuItems = [
    { label: '重命名', hint: 'F2' },
    { label: '删除', danger: true },
  ];

  function pushToast() {
    toasts?.push({ variant: 'success', title: '已保存', description: 'Svelte 5 smoke' });
  }
</script>

<main>
  <section data-test="toggle">
    <ToggleSwitch label="开关" {checked} onchange={(next) => (checked = next)} />
  </section>
  <section data-test="check"><CheckDraw label="勾选" /></section>
  <section data-test="tabs"><TabsSlide {tabs} /></section>
  <section data-test="accordion"><AccordionMorph {items} /></section>
  <section data-test="input"><InputFeedback /></section>
  <section data-test="digit"><DigitRoll value={count} unit="天" /></section>
  <section data-test="modal">
    <button type="button" data-open onclick={() => (modal = true)}>open</button>
    <ModalScale open={modal} title="标题" onclose={() => (modal = false)}><p>弹窗内容</p></ModalScale>
  </section>
  <section data-test="toast">
    <button type="button" data-toast onclick={pushToast}>toast</button>
    <ToastStack bind:this={toasts} />
  </section>
  <section data-test="spot">
    <SpotlightCard eyebrow="eyebrow" title="Spotlight" linkLabel="查看">卡片正文</SpotlightCard>
  </section>
  <section data-test="tilt"><TiltCard eyebrow="eyebrow" title="Tilt">卡片正文</TiltCard></section>
  <section data-test="text"><TextReveal lines={['第一行', '第二行']} /></section>
  <section data-test="shimmer"><ShimmerText>微光标题</ShimmerText></section>
  <section data-test="aurora"><AuroraBackground><p>极光背景</p></AuroraBackground></section>
  <section data-test="theme"><ThemeToggle checked={theme} label="深色" onchange={(next) => (theme = next)} /></section>
  <section data-test="ripple"><RippleButton>落盘</RippleButton></section>
  <section data-test="magnet"><MagneticButton>磁吸</MagneticButton></section>
  <section data-test="copy"><CopyButton value="vela-ui" /></section>
  <section data-test="type"><Typewriter text="令牌" speed={40} /></section>
  <section data-test="scramble"><TextScramble text="解码" /></section>
  <section data-test="rotate"><WordRotate words={['发布', '迭代']} /></section>
  <section data-test="marquee"><Marquee items={['甲', '乙']} /></section>
  <section data-test="tip"><Tooltip content="提示" label="触发" /></section>
  <section data-test="menu"><DropdownMenu items={menuItems} label="菜单" /></section>
  <section data-test="drawer">
    <button type="button" data-open onclick={() => (drawer = true)}>drawer</button>
    <DrawerSheet open={drawer} title="抽屉" onclose={() => (drawer = false)}><p>抽屉内容</p></DrawerSheet>
  </section>
  <section data-test="glow"><GlowCard eyebrow="eyebrow" title="Glow">卡片正文</GlowCard></section>
  <section data-test="beam"><BorderBeam eyebrow="eyebrow" title="Beam">卡片正文</BorderBeam></section>
  <section data-test="flip"><FlipCard eyebrow="eyebrow" title="Flip" backTitle="背面" back="说明">卡片正文</FlipCard></section>
</main>
