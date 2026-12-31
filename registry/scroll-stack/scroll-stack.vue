<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { initScrollStack } from './scroll-stack.js';
import './scroll-stack.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  label: { type: String, default: '堆叠滚动卡片' },
  itemDistance: { type: Number, default: 100 },
  itemStackDistance: { type: Number, default: 24 },
  stackPosition: { type: String, default: '15%' },
  itemScale: { type: Number, default: 0.05 },
  baseScale: { type: Number, default: 0.8 },
  dimAmount: { type: Number, default: 0.2 },
  blurAmount: { type: Number, default: 0 },
  tiltAmount: { type: Number, default: 0 },
  rotationAmount: { type: Number, default: 0 },
  holdDistance: { type: Number, default: 200 },
  smoothScroll: { type: Boolean, default: true },
  snap: { type: Boolean, default: false },
  windowScroll: { type: Boolean, default: false },
});

const root = ref(null);
let handle = null;

function mount() {
  if (handle) handle.destroy();
  handle = initScrollStack(root.value, { ...props, items: props.items });
}

onMounted(mount);
watch(() => [props.items, props.label, props.itemDistance, props.itemStackDistance, props.stackPosition, props.itemScale, props.baseScale, props.dimAmount, props.blurAmount, props.tiltAmount, props.rotationAmount, props.holdDistance, props.smoothScroll, props.snap, props.windowScroll], mount, { deep: true });
onBeforeUnmount(() => {
  if (handle) handle.destroy();
});
</script>

<template>
  <section ref="root" class="v-scroll" :aria-label="label"></section>
</template>
