<script setup>
import { ref } from 'vue';
import './file-drop.css';

defineProps({
  label: { type: String, default: '拖拽文件到这里，或点击选择' },
  multiple: { type: Boolean, default: true },
  variant: { type: String, default: 'default' },
});
const emit = defineEmits(['select']);
const over = ref(false);
const files = ref([]);

function addFiles(list) {
  files.value = [...list].map((file) => ({ name: file.name, size: file.size }));
  emit('select', files.value);
}

function humanSize(size) {
  return size > 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`;
}
</script>

<template>
  <div
    role="group"
    class="v-fdrop"
    :data-over="String(over)"
    :data-variant="variant"
    @dragover.prevent="over = true"
    @dragleave="over = false"
    @drop.prevent="over = false; $event.dataTransfer.files.length && addFiles($event.dataTransfer.files)"
  >
    <label class="v-fdrop__zone">
      <input
        class="v-fdrop__input"
        type="file"
        :multiple="multiple"
        :aria-label="label"
        @change="$event.target.files.length && addFiles($event.target.files)"
      />
      <svg class="v-fdrop__icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 16V4m0 0 4 4m-4-4L8 8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" />
      </svg>
      <span class="v-fdrop__text">{{ label }}</span>
    </label>
    <ul v-if="files.length" class="v-fdrop__list" aria-label="已选文件">
      <li v-for="(file, i) in files" :key="`${file.name}-${i}`" class="v-fdrop__file">
        <span class="v-fdrop__name">{{ file.name }}</span>
        <span class="v-fdrop__size">{{ humanSize(file.size) }}</span>
      </li>
    </ul>
  </div>
</template>
