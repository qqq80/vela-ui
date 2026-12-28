<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import './text-reveal.css';

defineProps({
  lines: { type: Array, default: () => [] },
  as: { type: String, default: 'h2' },
  className: { type: String, default: '' },
});
const run = ref(false);
const root = ref(null);
let observer;

onMounted(() => {
  const node = root.value?.$el || root.value;
  if (!node || typeof IntersectionObserver === 'undefined') {
    run.value = true;
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        run.value = true;
        observer.disconnect();
      }
    },
    { threshold: 0.4 },
  );
  observer.observe(node);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <component :is="as" ref="root" :class="['v-reveal', { 'is-run': run }, className]">
    <span v-for="(line, index) in lines" :key="index" class="v-reveal__unit">
      <span class="v-reveal__inner" :style="{ '--i': index }">{{ line }}</span>
    </span>
  </component>
</template>
