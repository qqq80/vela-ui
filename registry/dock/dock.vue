<script setup>
import './dock.css';

defineProps({
  items: { type: Array, default: () => [] },
  magnify: { type: Boolean, default: true },
  variant: { type: String, default: 'default' },
  label: { type: String, default: '程序坞' },
});
const emit = defineEmits(['select']);
</script>

<template>
  <div class="v-dock" role="toolbar" :aria-label="label" :data-magnify="String(magnify)" :data-variant="variant">
    <button
      v-for="(item, i) in items"
      :key="`${item.label}-${i}`"
      type="button"
      class="v-dock__item"
      :aria-label="item.label"
      @click="emit('select', item, i)"
    >
      <span class="v-dock__glyph" aria-hidden="true">{{ item.icon }}</span>
      <span class="v-dock__tip" aria-hidden="true">{{ item.label }}</span>
    </button>
  </div>
</template>
