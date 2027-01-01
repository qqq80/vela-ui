<script setup>
import { nextTick, ref, watch } from 'vue';
import './sheet-bottom.css';

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  variant: { type: String, default: 'default' },
});
const emit = defineEmits(['close']);
const panelRef = ref(null);

watch(
  () => props.open,
  (value) => {
    if (value) nextTick(() => panelRef.value?.focus());
  },
);
</script>

<template>
  <div class="v-sheet" :data-open="String(open)" :data-variant="variant" :aria-hidden="open ? undefined : 'true'">
    <div class="v-sheet__scrim" role="presentation" @click="emit('close')" />
    <div
      ref="panelRef"
      class="v-sheet__panel"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      tabindex="-1"
      @keydown.escape="emit('close')"
    >
      <div class="v-sheet__grip" aria-hidden="true" />
      <div class="v-sheet__head">
        <h2 class="v-sheet__title">{{ title }}</h2>
        <button type="button" class="v-sheet__close" aria-label="关闭" @click="emit('close')">
          <svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12" stroke="currentColor" stroke-width="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
      <div class="v-sheet__body"><slot /></div>
    </div>
  </div>
</template>
