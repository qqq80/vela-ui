<script setup>
import { computed, ref } from 'vue';
import './rating-stars.css';

const PATH = 'M12 2.8 14.9 8.7 21.4 9.6 16.7 14.2 17.8 20.7 12 17.6 6.2 20.7 7.3 14.2 2.6 9.6 9.1 8.7z';
const props = defineProps({
  value: { type: Number, default: null },
  defaultValue: { type: Number, default: 0 },
  max: { type: Number, default: 5 },
  label: { type: String, default: '评分' },
});
const emit = defineEmits(['update:value', 'change']);
const inner = ref(props.defaultValue);
const hover = ref(0);
const stars = ref([]);
const current = computed(() => (props.value === null ? inner.value : props.value));
const shown = computed(() => hover.value || current.value);

function setStar(el, i) {
  if (el) stars.value[i] = el;
}

function choose(n) {
  if (props.value === null) inner.value = n;
  emit('update:value', n);
  emit('change', n);
}

function onKey(i, event) {
  let next = current.value;
  if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = Math.min(props.max, current.value + 1);
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = Math.max(1, current.value ? current.value - 1 : props.max);
  else if (event.key === 'Home') next = 1;
  else if (event.key === 'End') next = props.max;
  else return;
  event.preventDefault();
  choose(next);
  stars.value[next - 1]?.focus();
}
</script>

<template>
  <div class="v-stars" @pointerleave="hover = 0">
    <div class="v-stars__list" role="radiogroup" :aria-label="label">
      <button
        v-for="i in max"
        :key="i"
        :ref="(el) => setStar(el, i - 1)"
        type="button"
        role="radio"
        :aria-checked="i - 1 === current - 1"
        :aria-label="`${i} 星`"
        class="v-stars__star"
        :data-on="i - 1 < current"
        :data-preview="i - 1 < shown"
        :tabindex="current ? (i - 1 === current - 1 ? 0 : -1) : i === 1 ? 0 : -1"
        @click="choose(i)"
        @keydown="onKey(i - 1, $event)"
        @pointerenter="hover = i"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="PATH" /></svg>
      </button>
    </div>
    <span class="v-stars__value">{{ current ? `${current} / ${max}` : '未评分' }}</span>
  </div>
</template>
