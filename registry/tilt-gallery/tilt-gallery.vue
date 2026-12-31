<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { initTiltGallery } from './tilt-gallery.js';
import './tilt-gallery.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  title: { type: String, default: '相册' },
  meta: { type: String, default: undefined },
  labels: { type: Object, default: undefined },
  start: { type: Number, default: 0 },
});

const root = ref(null);
let handle = null;

function mount() {
  if (handle) handle.destroy();
  handle = initTiltGallery(root.value, {
    items: props.items,
    title: props.title,
    meta: props.meta,
    labels: props.labels,
    start: props.start,
  });
}

onMounted(mount);
watch(() => [props.items, props.title, props.meta, props.labels, props.start], mount, { deep: true });
onBeforeUnmount(() => {
  if (handle) handle.destroy();
});
</script>

<template>
  <section ref="root" class="v-gallery" :aria-label="title"></section>
</template>
