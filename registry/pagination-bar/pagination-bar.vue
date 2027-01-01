<script setup>
import { computed, ref } from 'vue';
import './pagination-bar.css';

const props = defineProps({
  total: { type: Number, default: 8 },
  value: { type: Number, default: null },
  defaultValue: { type: Number, default: 1 },
  label: { type: String, default: '分页' },
});
const emit = defineEmits(['change']);
const inner = ref(props.defaultValue);

function pageItems(total, current) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total]);
  if (current <= 3) [2, 3, 4].forEach((n) => set.add(n));
  else if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => set.add(n));
  else [current - 1, current, current + 1].forEach((n) => set.add(n));
  const sorted = [...set].sort((a, b) => a - b);
  const out = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push('…');
    out.push(n);
  });
  return out;
}

const safeTotal = computed(() => Math.max(1, props.total));
const current = computed(() => Math.min(Math.max(1, props.value ?? inner.value), safeTotal.value));
const items = computed(() => pageItems(safeTotal.value, current.value));

function go(next) {
  if (next < 1 || next > safeTotal.value || next === current.value) return;
  if (props.value === null || props.value === undefined) inner.value = next;
  emit('change', next);
}
</script>

<template>
  <nav class="v-pager" :aria-label="label">
    <button
      type="button"
      class="v-pager__btn v-pager__arrow"
      aria-label="上一页"
      :disabled="current <= 1"
      @click="go(current - 1)"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
    </button>
    <template v-for="(item, i) in items" :key="i">
      <span v-if="item === '…'" class="v-pager__gap" aria-hidden="true">…</span>
      <button
        v-else
        type="button"
        class="v-pager__btn"
        :aria-label="`第 ${item} 页`"
        :aria-current="item === current ? 'page' : undefined"
        @click="go(item)"
      >
        {{ item }}
      </button>
    </template>
    <button
      type="button"
      class="v-pager__btn v-pager__arrow"
      aria-label="下一页"
      :disabled="current >= safeTotal"
      @click="go(current + 1)"
    >
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
    </button>
  </nav>
</template>
