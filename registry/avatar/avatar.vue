<script setup>
import { computed, ref, watch } from 'vue';
import './avatar.css';

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  name: { type: String, default: '' },
  size: { type: String, default: 'md' },
  shape: { type: String, default: 'circle' },
  status: { type: String, default: '' },
});

const failed = ref(false);
watch(() => props.src, () => { failed.value = false; });

const label = computed(() => props.alt || props.name || '头像');
const showImage = computed(() => Boolean(props.src) && !failed.value);

function initials(name) {
  const text = String(name || '').trim();
  if (!text) return '?';
  if (/[\u4e00-\u9fff]/.test(text)) return text.slice(0, 1);
  const parts = text.split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase();
}

const text = computed(() => initials(props.name || props.alt));
</script>

<template>
  <span
    class="v-avatar"
    role="img"
    :aria-label="label"
    :data-size="size"
    :data-shape="shape"
    :data-status="status || 'none'"
  >
    <img
      v-if="showImage"
      class="v-avatar__img"
      :src="src"
      alt=""
      aria-hidden="true"
      @error="failed = true"
    />
    <span v-else class="v-avatar__initials" aria-hidden="true">{{ text }}</span>
    <span v-if="status" class="v-avatar__status" aria-hidden="true"></span>
  </span>
</template>
