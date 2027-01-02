<script setup>
import './badge.css';

defineProps({
  tone: { type: String, default: 'neutral' },
  dot: Boolean,
});
</script>

<template>
  <span class="v-badge" :data-tone="tone" :data-dot="dot ? 'true' : 'false'">
    <slot />
  </span>
</template>
