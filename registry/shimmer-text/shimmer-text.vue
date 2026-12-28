<script setup>
import './shimmer-text.css';

defineProps({
  variant: { type: String, default: 'default' },
  as: { type: String, default: 'h2' },
  className: { type: String, default: '' },
});
</script>

<template>
  <component :is="as" :class="['v-shimmer', className]" :data-variant="variant">
    <slot />
  </component>
</template>
