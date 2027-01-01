<script setup>
import { ref } from 'vue';
import './tilt-card.css';

defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
});
const root = ref(null);
const inner = ref(null);

function reset() {
  if (!root.value || !inner.value) return;
  root.value.classList.remove('is-active');
  inner.value.style.setProperty('--rx', '0deg');
  inner.value.style.setProperty('--ry', '0deg');
}

function onMove(event) {
  if (!root.value || !inner.value) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = inner.value.getBoundingClientRect();
  const nx = (event.clientX - box.left) / box.width - 0.5;
  const ny = (event.clientY - box.top) / box.height - 0.5;
  root.value.classList.add('is-active');
  inner.value.style.setProperty('--ry', `${(nx * 16).toFixed(2)}deg`);
  inner.value.style.setProperty('--rx', `${(-ny * 12).toFixed(2)}deg`);
  inner.value.style.setProperty('--gx', `${event.clientX - box.left}px`);
  inner.value.style.setProperty('--gy', `${event.clientY - box.top}px`);
}
</script>

<template>
  <div class="v-tilt" role="group" ref="root" @pointermove="onMove" @pointerleave="reset">
    <div class="v-tilt__inner" ref="inner">
      <span class="v-tilt__glare" aria-hidden="true"></span>
      <div class="v-tilt__content">
        <p v-if="eyebrow" class="v-tilt__eyebrow">{{ eyebrow }}</p>
        <h3 class="v-tilt__title">{{ title }}</h3>
        <p class="v-tilt__text"><slot /></p>
      </div>
    </div>
  </div>
</template>
