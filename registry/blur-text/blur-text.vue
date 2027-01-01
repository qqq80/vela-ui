<script setup>
import './blur-text.css';

defineProps({
  text: { type: String, default: '' },
  variant: { type: String, default: 'default' },
});
</script>

<template>
  <span class="v-btext" :data-variant="variant" :aria-label="text">
    <span class="v-btext__chars" aria-hidden="true">
      <span v-for="(char, i) in [...text]" :key="i" class="v-btext__char" :style="{ '--i': i }">{{ char === ' ' ? '\u00A0' : char }}</span>
    </span>
  </span>
</template>
