<script setup>
import { computed, ref } from 'vue';
import './like-button.css';

const props = defineProps({
  count: { type: Number, default: 0 },
  label: { type: String, default: '喜欢' },
  defaultLiked: { type: Boolean, default: false },
  liked: { type: Boolean, default: null },
});
const emit = defineEmits(['update:liked', 'change']);
const inner = ref(props.defaultLiked);
const total = ref(props.count + (props.defaultLiked ? 1 : 0));
const on = computed(() => (props.liked === null ? inner.value : props.liked));

function toggle() {
  const next = !on.value;
  const nextTotal = total.value + (next ? 1 : -1);
  if (props.liked === null) inner.value = next;
  total.value = nextTotal;
  emit('update:liked', next);
  emit('change', next, nextTotal);
}
</script>

<template>
  <button class="v-like" type="button" :aria-pressed="String(on)" :data-liked="String(on)" @click="toggle">
    <span class="v-like__icon" aria-hidden="true">
      <svg viewBox="0 0 18 18">
        <path d="M9 15.2 2.9 9.1a3.7 3.7 0 0 1 5.2-5.2L9 4.8l.9-.9a3.7 3.7 0 0 1 5.2 5.2z" />
      </svg>
    </span>
    <span class="v-like__label">{{ label }}</span>
    <span class="v-like__count">{{ total }}</span>
  </button>
</template>
