<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { initCircularGallery } from './circular-gallery.js';
import './circular-gallery.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  bend: { type: Number, default: 3 },
  textColor: { type: String, default: 'var(--v-text)' },
  borderRadius: { type: Number, default: 0.05 },
  font: { type: String, default: 'bold 30px ui-sans-serif, system-ui, sans-serif' },
  scrollSpeed: { type: Number, default: 2 },
  scrollEase: { type: Number, default: 0.05 },
  itemSize: { type: Number, default: 1 },
  itemAspect: { type: Number, default: 0.78 },
  gap: { type: Number, default: 0.26 },
  wave: { type: Number, default: 1 },
  fadeEdges: { type: Number, default: 0.12 },
  shadow: { type: Number, default: 0.25 },
  grayscale: { type: Boolean, default: false },
  showTitles: { type: Boolean, default: true },
  snap: { type: Boolean, default: true },
  autoScroll: { type: Number, default: 0 },
  openOnClick: { type: Boolean, default: true },
  intro: { type: Boolean, default: true },
  dpr: { type: Number, default: 0 },
  label: { type: String, default: '圆环画廊' },
  closeLabel: { type: String, default: '关闭' },
  onItemClick: { type: Function, default: null },
  onActiveChange: { type: Function, default: null },
});

const root = ref(null);
let handle = null;

function mount() {
  if (handle) handle.destroy();
  handle = initCircularGallery(root.value, { ...props, items: props.items });
}

onMounted(mount);
watch(
  () => [
    props.items,
    props.bend,
    props.textColor,
    props.borderRadius,
    props.font,
    props.scrollSpeed,
    props.scrollEase,
    props.itemSize,
    props.itemAspect,
    props.gap,
    props.wave,
    props.fadeEdges,
    props.shadow,
    props.grayscale,
    props.showTitles,
    props.snap,
    props.autoScroll,
    props.openOnClick,
    props.intro,
    props.dpr,
    props.label,
    props.closeLabel,
  ],
  mount,
  { deep: true },
);
onBeforeUnmount(() => {
  if (handle) handle.destroy();
});

defineExpose({
  open: (i) => handle && handle.open(i),
  close: () => handle && handle.close(),
  focus: (i) => handle && handle.focus(i),
  next: () => handle && handle.next(),
  prev: () => handle && handle.prev(),
});
</script>

<template>
  <div ref="root" class="v-arc"></div>
</template>
