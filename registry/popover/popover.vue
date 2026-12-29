<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import './popover.css';

const props = defineProps({
  label: { type: String, default: '打开' },
  side: { type: String, default: 'bottom' },
  defaultOpen: { type: Boolean, default: false },
  open: { type: Boolean, default: null },
});
const emit = defineEmits(['update:open', 'change']);
const uid = `v-pop-${Math.random().toString(36).slice(2, 8)}`;
const inner = ref(props.defaultOpen);
const isOpen = () => (props.open === null ? inner.value : props.open);
const root = ref(null);
const trigger = ref(null);
const panel = ref(null);

function set(next) {
  if (props.open === null) inner.value = next;
  emit('update:open', next);
  emit('change', next);
  if (next) nextTick(() => panel.value?.focus());
}

function onDoc(event) {
  if (isOpen() && root.value && !root.value.contains(event.target)) set(false);
}

function onKey(event) {
  if (event.key === 'Escape' && isOpen()) {
    set(false);
    trigger.value?.focus();
  }
}

onMounted(() => document.addEventListener('pointerdown', onDoc));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDoc));
</script>

<template>
  <div class="v-pop" :class="{ 'is-open': isOpen() }" :data-side="side" ref="root" @keydown="onKey">
    <button
      class="v-pop__trigger"
      type="button"
      ref="trigger"
      aria-haspopup="dialog"
      :aria-expanded="isOpen()"
      :aria-controls="uid"
      @click="set(!isOpen())"
    >
      {{ label }}
      <svg class="v-pop__chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
    </button>
    <div class="v-pop__panel" :id="uid" role="dialog" :aria-label="label" tabindex="-1" ref="panel">
      <slot></slot>
    </div>
  </div>
</template>
