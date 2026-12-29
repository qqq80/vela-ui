<script setup>
import './highlight-marker.css';

defineProps({
  tone: { type: String, default: 'accent' },
});
</script>

<template>
  <mark class="v-mark" :data-tone="tone"><slot></slot></mark>
</template>
