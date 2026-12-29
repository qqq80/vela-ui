<script setup>
import './gradient-text.css';

defineProps({
  as: { type: String, default: 'span' },
});
</script>

<template>
  <component :is="as" class="v-grad"><slot></slot></component>
</template>
