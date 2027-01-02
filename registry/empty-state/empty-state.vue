<script setup>
import './empty-state.css';

defineProps({
  variant: { type: String, default: 'default' },
  title: { type: String, default: '这里还什么都没有' },
  description: { type: String, default: '创建第一条记录后，它会出现在这里，并按最近更新排序。' },
  action: { type: String, default: '' },
  secondary: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
});
defineEmits(['action', 'secondary']);
</script>

<template>
  <div class="v-empty" :data-variant="variant">
    <span class="v-empty__art" aria-hidden="true">
      <span class="v-empty__sheet"></span>
      <span class="v-empty__badge"></span>
    </span>
    <h3 class="v-empty__title">{{ title }}</h3>
    <p class="v-empty__desc">{{ description }}</p>
    <div v-if="action || secondary" class="v-empty__actions">
      <button v-if="action" class="v-empty__action" type="button" :disabled="disabled" @click="$emit('action')">
        {{ action }}
      </button>
      <button
        v-if="secondary"
        class="v-empty__action v-empty__action--ghost"
        type="button"
        @click="$emit('secondary')"
      >
        {{ secondary }}
      </button>
    </div>
  </div>
</template>
