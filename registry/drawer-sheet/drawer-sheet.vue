<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import './drawer-sheet.css';

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '筛选' },
  side: { type: String, default: 'right' },
  cancelLabel: { type: String, default: '重置' },
  confirmLabel: { type: String, default: '应用筛选' },
});
const emit = defineEmits(['close', 'confirm']);
const mounted = ref(props.open);
const visible = ref(false);
const panel = ref(null);
let timer;

function onKey(event) {
  if (event.key === 'Escape') emit('close');
}

watch(
  () => props.open,
  (isOpen) => {
    clearTimeout(timer);
    document.removeEventListener('keydown', onKey);
    if (isOpen) {
      mounted.value = true;
      requestAnimationFrame(() => (visible.value = true));
      document.addEventListener('keydown', onKey);
      nextTick(() => panel.value?.querySelector('button')?.focus());
    } else {
      visible.value = false;
      timer = setTimeout(() => (mounted.value = false), 420);
    }
  },
);

onBeforeUnmount(() => {
  clearTimeout(timer);
  document.removeEventListener('keydown', onKey);
});

function confirm() {
  emit('confirm');
  emit('close');
}
</script>

<template>
  <div v-if="mounted" class="v-drawer" :class="{ 'is-open': visible }" :data-side="side">
    <div class="v-drawer__scrim" @click="emit('close')"></div>
    <aside class="v-drawer__panel" role="dialog" aria-modal="true" :aria-label="title" ref="panel">
      <header class="v-drawer__head">
        <h2 class="v-drawer__title">{{ title }}</h2>
        <button class="v-drawer__close" type="button" aria-label="关闭抽屉" @click="emit('close')">
          <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
        </button>
      </header>
      <div class="v-drawer__body"><slot></slot></div>
      <footer class="v-drawer__foot">
        <button class="v-drawer__btn" type="button" @click="emit('close')">{{ cancelLabel }}</button>
        <button class="v-drawer__btn v-drawer__btn--accent" type="button" @click="confirm">{{ confirmLabel }}</button>
      </footer>
    </aside>
  </div>
</template>
