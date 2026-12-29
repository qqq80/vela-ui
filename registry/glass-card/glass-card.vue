<script setup>
import './glass-card.css';

defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
});
</script>

<template>
  <article class="v-glass">
    <div class="v-glass__inner">
      <p v-if="eyebrow" class="v-glass__eyebrow">{{ eyebrow }}</p>
      <h3 v-if="title" class="v-glass__title">{{ title }}</h3>
      <p class="v-glass__text"><slot></slot></p>
    </div>
  </article>
</template>
