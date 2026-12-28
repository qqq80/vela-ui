<script setup>
import { ref } from 'vue';
import ToggleSwitch from '../../registry/toggle-switch/toggle-switch.vue';
import CheckDraw from '../../registry/check-draw/check-draw.vue';
import InputFeedback from '../../registry/input-feedback/input-feedback.vue';
import TabsSlide from '../../registry/tabs-slide/tabs-slide.vue';
import TextReveal from '../../registry/text-reveal/text-reveal.vue';
import ShimmerText from '../../registry/shimmer-text/shimmer-text.vue';
import DigitRoll from '../../registry/digit-roll/digit-roll.vue';
import ModalScale from '../../registry/modal-scale/modal-scale.vue';
import ToastStack from '../../registry/toast-stack/toast-stack.vue';
import AccordionMorph from '../../registry/accordion-morph/accordion-morph.vue';
import AuroraBackground from '../../registry/aurora-bg/aurora-bg.vue';
import SpotlightCard from '../../registry/spotlight-card/spotlight-card.vue';
import TiltCard from '../../registry/tilt-card/tilt-card.vue';

const checked = ref(false);
const modal = ref(false);
const count = ref(12);
const toasts = ref(null);
const tabs = [
  { label: '概览', content: '第一页' },
  { label: '价格', content: '第二页' },
];
const items = [
  { title: '问题一', content: '回答一' },
  { title: '问题二', content: '回答二' },
];

function pushToast() {
  toasts.value?.push({ variant: 'success', title: '已保存', description: 'Vue 3 smoke' });
}
</script>

<template>
  <main>
    <section data-test="toggle">
      <ToggleSwitch v-model:checked="checked" label="开关" />
    </section>
    <section data-test="check"><CheckDraw label="勾选" /></section>
    <section data-test="tabs"><TabsSlide :tabs="tabs" /></section>
    <section data-test="accordion"><AccordionMorph :items="items" /></section>
    <section data-test="input"><InputFeedback /></section>
    <section data-test="digit"><DigitRoll :value="count" unit="天" /></section>
    <section data-test="modal">
      <button type="button" data-open @click="modal = true">open</button>
      <ModalScale :open="modal" title="标题" @close="modal = false"><p>弹窗内容</p></ModalScale>
    </section>
    <section data-test="toast">
      <button type="button" data-toast @click="pushToast">toast</button>
      <ToastStack ref="toasts" />
    </section>
    <section data-test="spot">
      <SpotlightCard eyebrow="eyebrow" title="Spotlight" link-label="查看">卡片正文</SpotlightCard>
    </section>
    <section data-test="tilt"><TiltCard eyebrow="eyebrow" title="Tilt">卡片正文</TiltCard></section>
    <section data-test="text"><TextReveal :lines="['第一行', '第二行']" /></section>
    <section data-test="shimmer"><ShimmerText>微光标题</ShimmerText></section>
    <section data-test="aurora"><AuroraBackground><p>极光背景</p></AuroraBackground></section>
  </main>
</template>
