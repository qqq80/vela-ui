<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import './modal-scale.css';

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  confirmLabel: { type: String, default: '确认' },
  cancelLabel: { type: String, default: '取消' },
});
const emit = defineEmits(['close']);
const mounted = ref(props.open);
const visible = ref(false);
const panel = ref(null);
let timer;
let lastFocused = null;

function close() {
  emit('close');
}

function onKey(event) {
  if (props.open && event.key === 'Escape') close();
}

watch(
  () => props.open,
  (isOpen) => {
    clearTimeout(timer);
    if (isOpen) {
      lastFocused = document.activeElement;
      mounted.value = true;
      requestAnimationFrame(() => {
        visible.value = true;
        nextTick(() => panel.value?.querySelector('button')?.focus());
      });
      document.body.style.overflow = 'hidden';
    } else {
      visible.value = false;
      timer = setTimeout(() => {
        mounted.value = false;
      }, 420);
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }
  },
  { immediate: true },
);

document.addEventListener('keydown', onKey);
onBeforeUnmount(() => {
  clearTimeout(timer);
  document.removeEventListener('keydown', onKey);
  document.body.style.overflow = '';
});
</script>

<template>
  <div
    v-if="mounted"
    class="v-modal"
    :class="{ 'is-open': visible }"
    role="dialog"
    aria-modal="true"
    :aria-label="title"
  >
    <div class="v-modal__scrim" @click="close"></div>
    <div class="v-modal__panel" ref="panel">
      <h3 v-if="title" class="v-modal__title">{{ title }}</h3>
      <div class="v-modal__body"><slot /></div>
      <div class="v-modal__actions">
        <button class="v-modal__btn" type="button" @click="close">{{ cancelLabel }}</button>
        <button class="v-modal__btn v-modal__btn--accent" type="button" @click="close">
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </div>
</template>
