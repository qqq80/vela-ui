<script setup>
import './orbiting-circles.css';

defineProps({
  items: { type: Array, default: () => [] },
  radius: { type: Number, default: 96 },
});
</script>

<template>
  <div class="v-orbit" :style="{ '--orbit-r': `${radius}px`, '--orbit-n': items.length || 1 }">
    <div class="v-orbit__center"><slot /></div>
    <span v-for="(item, i) in items" :key="`${item.label}-${i}`" class="v-orbit__item" :style="{ '--i': i }" aria-hidden="true">
      {{ item.icon }}
    </span>
  </div>
</template>
