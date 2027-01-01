<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import './scroll-progress.css';

defineProps({
  variant: { type: String, default: 'default' },
});
const pct = ref(0);
let ticking = false;

function update() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  pct.value = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0;
  ticking = false;
}

function onScroll() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
}

onMounted(() => {
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
});
</script>

<template>
  <div
    class="v-sprog"
    :data-variant="variant"
    role="progressbar"
    aria-label="页面阅读进度"
    :aria-valuenow="pct"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div class="v-sprog__bar" :style="{ transform: `scaleX(${pct / 100})` }" />
  </div>
</template>
