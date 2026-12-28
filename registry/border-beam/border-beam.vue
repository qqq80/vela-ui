<script setup>
import './border-beam.css';

defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
});
</script>

<template>
  <article class="v-beam">
    <div class="v-beam__inner">
      <p v-if="eyebrow" class="v-beam__eyebrow">{{ eyebrow }}</p>
      <h3 v-if="title" class="v-beam__title">{{ title }}</h3>
      <p class="v-beam__text"><slot></slot></p>
    </div>
  </article>
</template>
