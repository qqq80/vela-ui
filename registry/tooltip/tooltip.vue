<script setup>
import './tooltip.css';

defineProps({
  content: { type: String, default: '' },
  side: { type: String, default: 'top' },
  label: { type: String, default: '悬停查看' },
  open: { type: Boolean, default: false },
});

const uid = `v-tip-${Math.random().toString(36).slice(2, 8)}`;
</script>

<template>
  <span class="v-tip" :class="{ 'is-open': open }" :data-side="side">
    <button class="v-tip__trigger" type="button" :aria-describedby="uid">{{ label }}</button>
    <span class="v-tip__panel" role="tooltip" :id="uid">{{ content }}</span>
  </span>
</template>
