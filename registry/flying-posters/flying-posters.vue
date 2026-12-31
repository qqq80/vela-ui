<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { initFlyingPosters } from './flying-posters.js';
import './flying-posters.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  planeWidth: { type: Number, default: 320 },
  planeHeight: { type: Number, default: 320 },
  distortion: { type: Number, default: 3 },
  scrollEase: { type: Number, default: 0.01 },
  cameraFov: { type: Number, default: 45 },
  cameraZ: { type: Number, default: 20 },
  gap: { type: Number, default: undefined },
  columns: { type: Number, default: 1 },
  columnGap: { type: Number, default: 40 },
  alternate: { type: Boolean, default: true },
  radius: { type: Number, default: 0 },
  rotation: { type: Number, default: 180 },
  axis: { type: String, default: 'vertical' },
  speed: { type: Number, default: 0 },
  lean: { type: Number, default: 0 },
  fade: { type: Number, default: 0 },
  shading: { type: Number, default: 0 },
  wheel: { type: Boolean, default: true },
  drag: { type: Boolean, default: true },
  pageScroll: { type: Number, default: 0 },
  label: { type: String, default: '飞行海报' },
  onItemClick: { type: Function, default: null },
});

const root = ref(null);
let handle = null;

function mount() {
  if (handle) handle.destroy();
  handle = initFlyingPosters(root.value, { ...props, items: props.items });
}

onMounted(mount);
watch(
  () => [
    props.items,
    props.planeWidth,
    props.planeHeight,
    props.distortion,
    props.scrollEase,
    props.cameraFov,
    props.cameraZ,
    props.gap,
    props.columns,
    props.columnGap,
    props.alternate,
    props.radius,
    props.rotation,
    props.axis,
    props.speed,
    props.lean,
    props.fade,
    props.shading,
    props.wheel,
    props.drag,
    props.pageScroll,
    props.label,
  ],
  mount,
  { deep: true },
);
onBeforeUnmount(() => {
  if (handle) handle.destroy();
});

defineExpose({
  wake: () => handle && handle.wake(),
});
</script>

<template>
  <div ref="root" class="v-posters"></div>
</template>
