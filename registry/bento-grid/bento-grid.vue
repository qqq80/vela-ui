<script setup>
import './bento-grid.css';

defineProps({
  items: { type: Array, default: () => [] },
  variant: { type: String, default: 'default' },
});
</script>

<template>
  <div class="v-bento" :data-variant="variant">
    <div v-for="(item, i) in items" :key="i" class="v-bento__cell" :data-span="item.span || ''">
      <span v-if="item.eyebrow" class="v-bento__eyebrow">{{ item.eyebrow }}</span>
      <h3 class="v-bento__title">{{ item.title }}</h3>
      <p v-if="item.text" class="v-bento__text">{{ item.text }}</p>
    </div>
  </div>
</template>
