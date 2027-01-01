<script setup>
import { computed } from 'vue';
import './loading-button.css';

const props = defineProps({
  variant: { type: String, default: 'solid' },
  loading: { type: Boolean, default: false },
  success: { type: Boolean, default: false },
  loadingText: { type: String, default: '处理中…' },
  successText: { type: String, default: '已完成' },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(['click']);

const state = computed(() => (props.loading ? 'loading' : props.success ? 'success' : 'idle'));
const fallbackLabel = computed(() =>
  state.value === 'loading' ? props.loadingText : state.value === 'success' ? props.successText : '',
);
</script>

<template>
  <button
    type="button"
    class="v-loadbtn"
    :data-variant="variant"
    :data-state="state"
    :disabled="disabled || loading"
    :aria-busy="loading"
    @click="emit('click', $event)"
  >
    <span class="v-loadbtn__spinner" aria-hidden="true"></span>
    <span class="v-loadbtn__icon" aria-hidden="true">
      <svg viewBox="0 0 16 16"><path d="M3 8.4l3.4 3.4L13.2 4.6" /></svg>
    </span>
    <span class="v-loadbtn__label" aria-live="polite">
      <template v-if="state === 'idle'"><slot>提交</slot></template>
      <template v-else>{{ fallbackLabel }}</template>
    </span>
  </button>
</template>
