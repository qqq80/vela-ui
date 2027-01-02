<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import './select-field.css';

const props = defineProps({
  label: { type: String, default: '选择一项' },
  options: { type: Array, default: () => [] },
  defaultValue: { type: String, default: '' },
  disabled: Boolean,
});
const emit = defineEmits(['change']);

const uid = Math.random().toString(36).slice(2, 7);
const open = ref(false);
const value = ref(props.defaultValue);
const active = ref(0);
const rootEl = ref(null);
const buttonEl = ref(null);
const selected = computed(() => props.options.find((option) => option.value === value.value) || null);

function onDocDown(event) {
  if (rootEl.value && !rootEl.value.contains(event.target)) open.value = false;
}
onMounted(() => document.addEventListener('pointerdown', onDocDown));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocDown));

function openList() {
  const index = props.options.findIndex((option) => option.value === value.value);
  active.value = index >= 0 ? index : 0;
  open.value = true;
}

function commit(index) {
  const option = props.options[index];
  if (!option) return;
  value.value = option.value;
  open.value = false;
  emit('change', option.value);
  if (buttonEl.value) buttonEl.value.focus();
}

function onKeydown(event) {
  const { key } = event;
  if (key === 'ArrowDown' || key === 'ArrowUp') {
    event.preventDefault();
    if (!open.value) return openList();
    const step = key === 'ArrowDown' ? 1 : -1;
    active.value = Math.min(props.options.length - 1, Math.max(0, active.value + step));
  } else if (key === 'Home' || key === 'End') {
    if (!open.value) return;
    event.preventDefault();
    active.value = key === 'Home' ? 0 : props.options.length - 1;
  } else if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    if (open.value) commit(active.value);
    else openList();
  } else if (key === 'Escape') {
    if (!open.value) return;
    event.preventDefault();
    open.value = false;
  } else if (key.length === 1 && /\S/.test(key)) {
    const char = key.toLowerCase();
    const start = open.value ? active.value + 1 : 0;
    const hit = props.options.findIndex((option, offset) => {
      const index = (start + offset) % props.options.length;
      return String(props.options[index].label).toLowerCase().startsWith(char);
    });
    if (hit === -1) return;
    const index = (start + hit) % props.options.length;
    if (open.value) active.value = index;
    else commit(index);
  }
}
</script>

<template>
  <div
    ref="rootEl"
    class="v-select"
    :data-open="open ? 'true' : 'false'"
    :data-filled="selected ? 'true' : 'false'"
    :data-disabled="disabled ? 'true' : 'false'"
  >
    <button
      ref="buttonEl"
      class="v-select__control"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="open ? 'true' : 'false'"
      :aria-controls="`${uid}-list`"
      :aria-labelledby="`${uid}-label`"
      :aria-activedescendant="open ? `${uid}-opt-${active}` : undefined"
      :disabled="disabled"
      @click="open ? (open = false) : openList()"
      @keydown="onKeydown"
    >
      <span class="v-select__value">{{ selected ? selected.label : '' }}</span>
      <span class="v-select__label" :id="`${uid}-label`">{{ label }}</span>
      <svg class="v-select__chevron" viewBox="0 0 24 24" aria-hidden="true">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
    <ul class="v-select__list" :id="`${uid}-list`" role="listbox" :aria-labelledby="`${uid}-label`" :hidden="!open">
      <li
        v-for="(option, index) in options"
        :key="option.value"
        :id="`${uid}-opt-${index}`"
        class="v-select__opt"
        role="option"
        :aria-selected="option.value === value ? 'true' : 'false'"
        :data-active="index === active ? 'true' : 'false'"
        @pointermove="active = index"
        @click="commit(index)"
      >
        <span>{{ option.label }}</span>
        <svg class="v-select__check" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 12 5 5 9-10" />
        </svg>
      </li>
    </ul>
  </div>
</template>
