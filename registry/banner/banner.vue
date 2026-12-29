<script setup>
import { ref } from 'vue';
import './banner.css';

const props = defineProps({
  variant: { type: String, default: 'info' },
  label: { type: String, default: '通知' },
  dismissible: { type: Boolean, default: true },
  defaultOpen: { type: Boolean, default: true },
});
const emit = defineEmits(['dismiss']);
const open = ref(props.defaultOpen);

function dismiss() {
  open.value = false;
  emit('dismiss');
}
</script>

<template>
  <div class="v-banner" role="region" :aria-label="label" :data-variant="variant" :data-open="String(open)" :aria-hidden="!open">
    <div class="v-banner__clip">
      <div class="v-banner__inner">
        <span class="v-banner__dot" aria-hidden="true"></span>
        <p class="v-banner__text"><slot></slot></p>
        <button v-if="dismissible" class="v-banner__close" type="button" aria-label="关闭通知" @click="dismiss">
          <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
        </button>
      </div>
    </div>
  </div>
</template>
