<script setup>
import { onBeforeUnmount, ref } from 'vue';
import './toast-stack.css';

function tokenMs(name, fallback) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return raw.endsWith('ms') ? n : n * 1000;
}

const props = defineProps({
  max: { type: Number, default: 3 },
  duration: { type: Number, default: null },
});
const items = ref([]);
const timers = new Map();
let seed = 0;

function remove(id) {
  clearTimeout(timers.get(id));
  timers.delete(id);
  items.value = items.value.map((item) => (item.id === id ? { ...item, leaving: true } : item));
  const timer = setTimeout(() => {
    items.value = items.value.filter((item) => item.id !== id);
    timers.delete(`x-${id}`);
  }, tokenMs('--v-dur-2', 220) + 16);
  timers.set(`x-${id}`, timer);
}

function push({ variant = 'info', title, description } = {}) {
  const id = ++seed;
  const ttl = props.duration ?? tokenMs('--v-dur-4', 620) * 6;
  items.value = [
    ...items.value.slice(-(props.max - 1)),
    { id, variant, title, description, ttl, entering: true, leaving: false },
  ];
  timers.set(id, setTimeout(() => remove(id), ttl));
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const item = items.value.find((entry) => entry.id === id);
      if (item) item.entering = false;
    });
  });
}

onBeforeUnmount(() => {
  timers.forEach((timer) => clearTimeout(timer));
  timers.clear();
});

defineExpose({ push });
</script>

<template>
  <slot :push="push" />
  <div class="v-toasts" role="region" aria-label="通知" aria-live="polite">
    <div
      v-for="item in items"
      :key="item.id"
      class="v-toast"
      :class="{ 'is-entering': item.entering, 'is-leaving': item.leaving }"
      :data-variant="item.variant"
      :style="{ '--v-toast-ttl': `${item.ttl}ms` }"
      :role="item.variant === 'error' ? 'alert' : 'status'"
    >
      <span class="v-toast__dot" aria-hidden="true"></span>
      <div class="v-toast__text">
        <p class="v-toast__title">{{ item.title }}</p>
        <p v-if="item.description" class="v-toast__desc">{{ item.description }}</p>
      </div>
      <button class="v-toast__close" type="button" aria-label="关闭通知" @click="remove(item.id)">
        ×
      </button>
      <span class="v-toast__timer" aria-hidden="true"></span>
    </div>
  </div>
</template>
