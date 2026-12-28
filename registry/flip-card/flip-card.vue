<script setup>
import './flip-card.css';

defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  backTitle: { type: String, default: '背面' },
  back: { type: String, default: '' },
  flipped: { type: Boolean, default: false },
});
</script>

<template>
  <article class="v-flip" tabindex="0" :data-flipped="String(flipped)">
    <div class="v-flip__inner">
      <div class="v-flip__face v-flip__face--front">
        <p v-if="eyebrow" class="v-flip__eyebrow">{{ eyebrow }}</p>
        <h3 class="v-flip__title">{{ title }}</h3>
        <p class="v-flip__text"><slot></slot></p>
      </div>
      <div class="v-flip__face v-flip__face--back">
        <p class="v-flip__eyebrow">背面</p>
        <h3 class="v-flip__title">{{ backTitle }}</h3>
        <p class="v-flip__text">{{ back }}</p>
      </div>
    </div>
  </article>
</template>
