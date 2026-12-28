<script setup>
import { ref } from 'vue';
import './glow-card.css';

defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
});

const card = ref(null);

function move(event) {
  if (!card.value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = card.value.getBoundingClientRect();
  card.value.style.setProperty('--mx', `${event.clientX - box.left}px`);
  card.value.style.setProperty('--my', `${event.clientY - box.top}px`);
}

function reset() {
  if (!card.value) return;
  card.value.style.setProperty('--mx', '50%');
  card.value.style.setProperty('--my', '0%');
}
</script>

<template>
  <article class="v-glow" ref="card" @pointermove="move" @pointerleave="reset">
    <div class="v-glow__inner">
      <p v-if="eyebrow" class="v-glow__eyebrow">{{ eyebrow }}</p>
      <h3 v-if="title" class="v-glow__title">{{ title }}</h3>
      <p class="v-glow__text"><slot></slot></p>
    </div>
  </article>
</template>
