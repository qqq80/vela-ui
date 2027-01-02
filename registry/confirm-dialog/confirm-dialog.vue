<script setup>
import { onMounted, ref, watch } from 'vue';
import './confirm-dialog.css';

const props = defineProps({
  open: Boolean,
  title: { type: String, default: '确认操作' },
  description: { type: String, default: '' },
  confirmLabel: { type: String, default: '确认' },
  cancelLabel: { type: String, default: '取消' },
  danger: Boolean,
});
const emit = defineEmits(['confirm', 'cancel']);

const uid = Math.random().toString(36).slice(2, 7);
const dialogEl = ref(null);

function sync(open) {
  const dialog = dialogEl.value;
  if (!dialog) return;
  if (open && !dialog.open) dialog.showModal();
  if (!open && dialog.open) dialog.close();
}

onMounted(() => sync(props.open));
watch(() => props.open, sync);
</script>

<template>
  <dialog
    ref="dialogEl"
    class="v-confirm"
    :data-tone="danger ? 'danger' : 'accent'"
    :aria-labelledby="`${uid}-title`"
    :aria-describedby="description ? `${uid}-desc` : undefined"
    @cancel.prevent="emit('cancel')"
    @click="(event) => { if (event.target === dialogEl) emit('cancel'); }"
  >
    <div class="v-confirm__panel">
      <span class="v-confirm__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5" />
          <path d="M12 16.5v.01" />
        </svg>
      </span>
      <h2 class="v-confirm__title" :id="`${uid}-title`">{{ title }}</h2>
      <p v-if="description" class="v-confirm__desc" :id="`${uid}-desc`">{{ description }}</p>
      <div class="v-confirm__actions">
        <button class="v-confirm__btn" type="button" @click="emit('cancel')">{{ cancelLabel }}</button>
        <button class="v-confirm__btn v-confirm__btn--primary" type="button" @click="emit('confirm')">
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </dialog>
</template>
