<script setup>
import './separator.css';

defineProps({
  orientation: { type: String, default: 'horizontal' },
  label: { type: String, default: '' },
});
</script>

<template>
  <div
    class="v-sep"
    role="separator"
    :aria-orientation="orientation"
    :data-orientation="orientation"
    :data-label="label ? 'true' : 'false'"
  >
    <span v-if="label" class="v-sep__label">{{ label }}</span>
  </div>
</template>
