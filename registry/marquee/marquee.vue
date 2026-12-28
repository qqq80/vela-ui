<script setup>
import './marquee.css';

defineProps({
  items: { type: Array, default: () => [] },
  variant: { type: String, default: 'default' },
});
</script>

<template>
  <div class="v-marquee" :data-variant="variant">
    <div class="v-marquee__track">
      <div class="v-marquee__group">
        <span v-for="item in items" :key="item" class="v-marquee__item">{{ item }}</span>
      </div>
      <div class="v-marquee__group" aria-hidden="true">
        <span v-for="item in items" :key="`dup-${item}`" class="v-marquee__item">{{ item }}</span>
      </div>
    </div>
  </div>
</template>
