<script setup>
import './skeleton-loader.css';

defineProps({
  lines: { type: Number, default: 3 },
  avatar: { type: Boolean, default: false },
  animated: { type: Boolean, default: true },
  label: { type: String, default: '加载中' },
});
</script>

<template>
  <div
    class="v-skel"
    role="status"
    aria-busy="true"
    :aria-label="label"
    :data-animated="animated ? 'true' : 'false'"
  >
    <span v-if="avatar" class="v-skel__avatar" aria-hidden="true"></span>
    <span class="v-skel__lines" aria-hidden="true">
      <span v-for="n in lines" :key="n" class="v-skel__line"></span>
    </span>
  </div>
</template>
