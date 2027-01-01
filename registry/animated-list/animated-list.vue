<script setup>
import './animated-list.css';

defineProps({
  items: { type: Array, default: () => [] },
  label: { type: String, default: '动态消息' },
  variant: { type: String, default: 'default' },
});
</script>

<template>
  <ul class="v-alist" :data-variant="variant" :aria-label="label">
    <li v-for="(item, i) in items" :key="`${item.name}-${i}`" class="v-alist__item" :style="{ '--i': i }">
      <span class="v-alist__dot" aria-hidden="true">{{ (item.name || '·').slice(0, 1) }}</span>
      <div class="v-alist__body">
        <span class="v-alist__name">{{ item.name }}</span>
        <p class="v-alist__msg">{{ item.message }}</p>
      </div>
      <span v-if="item.time" class="v-alist__time">{{ item.time }}</span>
    </li>
  </ul>
</template>
