<script setup>
import { ref } from 'vue';
import './check-draw.css';

const props = defineProps({
  label: { type: String, required: true },
  defaultChecked: { type: Boolean, default: false },
  size: { type: String, default: 'default' },
});
const emit = defineEmits(['update:checked', 'change']);
const uid = `v-check-${Math.random().toString(36).slice(2, 8)}`;
const checked = ref(props.defaultChecked);

function handle(event) {
  const next = event.target.checked;
  checked.value = next;
  emit('update:checked', next);
  emit('change', next);
}
</script>

<template>
  <label class="v-check" :for="uid" :data-size="size">
    <input :id="uid" type="checkbox" :checked="checked" @change="handle" />
    <span class="v-check__box">
      <svg viewBox="0 0 14 14" aria-hidden="true">
        <path d="M2.2 7.4 L5.6 10.8 L11.8 3.4" />
      </svg>
    </span>
    <span class="v-check__label">{{ label }}</span>
  </label>
</template>
