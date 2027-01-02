<script setup>
import './hover-card.css';

defineProps({
  label: { type: String, default: '悬停查看' },
  title: { type: String, default: '发布窗口' },
  description: { type: String, default: '' },
  meta: { type: String, default: '' },
  placement: { type: String, default: 'top' },
  open: Boolean,
});

const uid = Math.random().toString(36).slice(2, 7);
</script>

<template>
  <span class="v-hovercard" :data-placement="placement" :data-open="open ? 'true' : 'false'">
    <button class="v-hovercard__trigger" type="button" :aria-describedby="`${uid}-card`">
      {{ label }}
    </button>
    <span class="v-hovercard__card" :id="`${uid}-card`" role="tooltip">
      <span class="v-hovercard__title">{{ title }}</span>
      <span v-if="description" class="v-hovercard__desc">{{ description }}</span>
      <span v-if="meta" class="v-hovercard__meta">{{ meta }}</span>
    </span>
  </span>
</template>
