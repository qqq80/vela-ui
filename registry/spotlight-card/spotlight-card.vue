<script setup>
import { ref } from 'vue';
import './spotlight-card.css';

defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  linkLabel: { type: String, default: '' },
  linkHref: { type: String, default: '#' },
});
const root = ref(null);

function onMove(event) {
  const node = root.value;
  if (!node) return;
  const box = node.getBoundingClientRect();
  node.style.setProperty('--mx', `${event.clientX - box.left}px`);
  node.style.setProperty('--my', `${event.clientY - box.top}px`);
}
</script>

<template>
  <article class="v-spot" ref="root" @pointermove="onMove">
    <p v-if="eyebrow" class="v-spot__eyebrow">{{ eyebrow }}</p>
    <h3 class="v-spot__title">{{ title }}</h3>
    <p class="v-spot__text"><slot /></p>
    <a v-if="linkLabel" class="v-spot__link" :href="linkHref">{{ linkLabel }} →</a>
  </article>
</template>
