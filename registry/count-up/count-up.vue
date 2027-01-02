<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import './count-up.css';

const props = defineProps({
  value: { type: Number, default: 0 },
  from: { type: Number, default: 0 },
  prefix: { type: String, default: '' },
  suffix: { type: String, default: '' },
});
const root = ref(null);
const display = ref(props.from);
const done = ref(false);
let raf = 0;

function run() {
  cancelAnimationFrame(raf);
  const el = root.value;
  if (!el) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    display.value = props.value;
    done.value = true;
    return;
  }
  const raw = getComputedStyle(el).getPropertyValue('--v-dur-3').trim();
  const duration = Math.max((parseFloat(raw) || 380) * 2, 1);
  const start = performance.now();
  done.value = false;
  display.value = props.from;
  const tick = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    const eased = 1 - (1 - t) ** 3;
    display.value = Math.round(props.from + (props.value - props.from) * eased);
    if (t < 1) raf = requestAnimationFrame(tick);
    else done.value = true;
  };
  raf = requestAnimationFrame(tick);
}

watch(() => [props.value, props.from], run);
onMounted(run);
onBeforeUnmount(() => cancelAnimationFrame(raf));
</script>

<template>
  <span class="v-count" ref="root" :data-done="String(done)">
    <span v-if="prefix" class="v-count__prefix">{{ prefix }}</span>
    <span class="v-count__value">{{ display }}</span>
    <span v-if="suffix" class="v-count__suffix">{{ suffix }}</span>
  </span>
</template>
