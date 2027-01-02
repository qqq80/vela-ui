<script setup>
import './scroll-area.css';

defineProps({
  items: { type: Array, default: () => [] },
  label: { type: String, default: '可滚动内容' },
});
</script>

<template>
  <div class="v-scroll" tabindex="0" role="region" :aria-label="label">
    <ul class="v-scroll__list">
      <li v-for="(item, index) in items" :key="index" class="v-scroll__item">{{ item }}</li>
    </ul>
  </div>
</template>
