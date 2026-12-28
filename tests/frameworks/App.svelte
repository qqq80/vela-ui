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

  let checked = $state(false);
  let modal = $state(false);
  let count = $state(12);
  let toasts = $state();

  const tabs = [
    { label: '概览', content: '第一页' },
    { label: '价格', content: '第二页' },
  ];
  const items = [
    { title: '问题一', content: '回答一' },
    { title: '问题二', content: '回答二' },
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
</main>
