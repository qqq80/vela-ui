<script setup>
import { computed, ref, watch, onBeforeUnmount } from 'vue';
import './digit-roll.css';

function tokenMs(name, fallback) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return raw.endsWith('ms') ? n : n * 1000;
}

const props = defineProps({
  value: { type: Number, default: 0 },
  unit: { type: String, default: '' },
  duration: { type: Number, default: 1 },
});
const target = computed(() => Math.round(Number(props.value) || 0));
const display = ref(0);
let frame = 0;

function animate() {
  cancelAnimationFrame(frame);
  const from = display.value;
  const delta = target.value - from;
  if (!delta) return;
  const start = performance.now();
  const total = tokenMs('--v-dur-4', 620) * props.duration;
  const tick = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / total));
    display.value = Math.round(from + delta * (1 - Math.pow(1 - t, 3)));
    if (t < 1) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}

watch(target, animate, { immediate: true });
onBeforeUnmount(() => cancelAnimationFrame(frame));
const digits = computed(() => String(display.value).split(''));
</script>

<template>
  <span class="v-digits" :aria-label="`${target}${unit ? ` ${unit}` : ''}`">
    <span v-for="(digit, index) in digits" :key="index" class="v-digits__col" aria-hidden="true">
      <span class="v-digits__strip" :style="{ '--d': digit }">
        <span v-for="d in 10" :key="d">{{ d - 1 }}</span>
      </span>
    </span>
    <span v-if="unit" class="v-digits__unit">{{ unit }}</span>
  </span>
</template>
