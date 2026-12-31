<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { initDepthCarousel } from './depth-carousel.js';
import './depth-carousel.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  cardWidth: { type: Number, default: 300 },
  cardHeight: { type: Number, default: 380 },
  radius: { type: Number, default: 18 },
  tint: { type: String, default: 'var(--v-bg)' },
  depth: { type: Number, default: 220 },
  spread: { type: Number, default: 90 },
  tilt: { type: Number, default: 22 },
  tiltDirection: { type: String, default: 'right' },
  perspective: { type: Number, default: 1400 },
  visibleCards: { type: Number, default: 4 },
  falloff: { type: Number, default: 0.2 },
  blur: { type: Number, default: 6 },
  duration: { type: Number, default: 0 },
  ease: { type: String, default: 'power3.out' },
  autoplay: { type: Boolean, default: false },
  autoplayDelay: { type: Number, default: 3200 },
  loop: { type: Boolean, default: true },
  showControls: { type: Boolean, default: true },
  showIndicators: { type: Boolean, default: true },
  label: { type: String, default: '深度轮播' },
  slidesLabel: { type: String, default: '选择卡片' },
  prevLabel: { type: String, default: '上一张' },
  nextLabel: { type: String, default: '下一张' },
  onChange: { type: Function, default: null },
});

const root = ref(null);
let handle = null;

function mount() {
  if (handle) handle.destroy();
  handle = initDepthCarousel(root.value, { ...props, items: props.items });
}

onMounted(mount);
watch(
  () => [
    props.items,
    props.cardWidth,
    props.cardHeight,
    props.radius,
    props.tint,
    props.depth,
    props.spread,
    props.tilt,
    props.tiltDirection,
    props.perspective,
    props.visibleCards,
    props.falloff,
    props.blur,
    props.duration,
    props.ease,
    props.autoplay,
    props.autoplayDelay,
    props.loop,
    props.showControls,
    props.showIndicators,
    props.label,
    props.slidesLabel,
    props.prevLabel,
    props.nextLabel,
  ],
  mount,
  { deep: true },
);
onBeforeUnmount(() => {
  if (handle) handle.destroy();
});

defineExpose({
  goTo: (index, animate) => handle && handle.goTo(index, animate),
  next: () => handle && handle.next(),
  prev: () => handle && handle.prev(),
});
</script>

<template>
  <section ref="root" class="v-depth" :aria-label="label"></section>
</template>
