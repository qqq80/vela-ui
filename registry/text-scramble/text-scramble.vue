<script setup>
import { ref } from 'vue';
import './text-scramble.css';

const GLYPHS = '!<>-_\\/[]{}=+*^?#';

const props = defineProps({
  text: { type: String, default: '' },
  size: { type: String, default: 'default' },
  duration: { type: Number, default: 620 },
});

const root = ref(null);
const out = ref(null);
let busy = false;

function run() {
  if (busy || !out.value) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  busy = true;
  root.value.classList.add('is-scrambling');
  const chars = Array.from(props.text);
  const start = performance.now();

  function tick(now) {
    const t = now - start;
    let frame = '';
    for (let i = 0; i < chars.length; i += 1) {
      const revealAt = (i / chars.length) * props.duration;
      frame += t >= revealAt ? chars[i] : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    out.value.textContent = frame;
    if (t < props.duration) {
      requestAnimationFrame(tick);
    } else {
      out.value.textContent = props.text;
      root.value.classList.remove('is-scrambling');
      busy = false;
    }
  }
  requestAnimationFrame(tick);
}
</script>

<template>
  <span
    class="v-scramble"
    ref="root"
    role="text"
    tabindex="0"
    :aria-label="text"
    :data-size="size"
    @pointerenter="run"
    @focus="run"
  >
    <span class="v-scramble__inner" ref="out" aria-hidden="true">{{ text }}</span>
  </span>
</template>
