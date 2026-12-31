<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { initMorphSlider } from './morph-slider.js';
import './morph-slider.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  startIndex: { type: Number, default: 0 },
  transition: { type: String, default: 'melt' },
  duration: { type: Number, default: 0 },
  ease: { type: String, default: 'power2.inOut' },
  intensity: { type: Number, default: 0.55 },
  scale: { type: Number, default: 2.4 },
  aberration: { type: Number, default: 0.35 },
  drift: { type: Number, default: 0.4 },
  autoplay: { type: Boolean, default: false },
  autoplayDelay: { type: Number, default: 4 },
  loop: { type: Boolean, default: true },
  radius: { type: Number, default: 16 },
  overlayColor: { type: String, default: '#000000' },
  showCaptions: { type: Boolean, default: true },
  showControls: { type: Boolean, default: true },
  showIndicators: { type: Boolean, default: true },
  label: { type: String, default: '变形滑块' },
  slidesLabel: { type: String, default: '选择幻灯片' },
  prevLabel: { type: String, default: '上一张' },
  nextLabel: { type: String, default: '下一张' },
  onIndexChange: { type: Function, default: null },
});

const root = ref(null);
let handle = null;

function mount() {
  if (handle) handle.destroy();
  handle = initMorphSlider(root.value, { ...props, items: props.items });
}

onMounted(mount);
watch(
  () => [
    props.items,
    props.startIndex,
    props.transition,
    props.duration,
    props.ease,
    props.intensity,
    props.scale,
    props.aberration,
    props.drift,
    props.autoplay,
    props.autoplayDelay,
    props.loop,
    props.radius,
    props.overlayColor,
    props.showCaptions,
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
  next: () => handle && handle.next(),
  prev: () => handle && handle.prev(),
  goTo: (dir) => handle && handle.goTo(dir),
});
</script>

<template>
  <div ref="root" class="v-morph"></div>
</template>
