<script setup>
import './spinner.css';

defineProps({
  size: { type: String, default: 'md' },
  tone: { type: String, default: 'accent' },
  label: { type: String, default: '加载中' },
});
</script>

<template>
  <span class="v-spinner" :data-size="size" :data-tone="tone" role="status" aria-live="polite">
    <svg class="v-spinner__ring" viewBox="0 0 24 24" aria-hidden="true">
      <circle class="v-spinner__track" cx="12" cy="12" r="9" />
      <circle class="v-spinner__arc" cx="12" cy="12" r="9" />
    </svg>
    <span class="v-spinner__label">{{ label }}</span>
  </span>
</template>
