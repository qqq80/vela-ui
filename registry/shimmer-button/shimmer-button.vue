<script setup>
import './shimmer-button.css';

defineProps({
  size: { type: String, default: 'default' },
  spark: { type: Boolean, default: true },
});
const emit = defineEmits(['click']);
</script>

<template>
  <button type="button" class="v-shbtn" :data-size="size" @click="emit('click', $event)">
    <span class="v-shbtn__label">
      <svg v-if="spark" class="v-shbtn__spark" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1.5 9.6 6 14 8l-4.4 2L8 14.5 6.4 10 2 8l4.4-2L8 1.5Z" fill="currentColor" />
      </svg>
      <slot />
    </span>
  </button>
</template>
