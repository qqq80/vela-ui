<script setup>
import { ref, computed } from 'vue';
import './toggle-switch.css';

const props = defineProps({
  label: { type: String, default: '开启' },
  defaultChecked: { type: Boolean, default: false },
  checked: { type: Boolean, default: null },
  disabled: { type: Boolean, default: false },
  size: { type: String, default: 'default' },
});
const emit = defineEmits(['update:checked', 'change']);
const uid = `v-toggle-${Math.random().toString(36).slice(2, 8)}`;
const inner = ref(props.defaultChecked);
const on = computed(() => (props.checked === null ? inner.value : props.checked));

function handle(event) {
  const next = event.target.checked;
  inner.value = next;
  emit('update:checked', next);
  emit('change', next);
}
</script>

<template>
  <label class="v-toggle" :for="uid" :data-size="size">
    <input
      :id="uid"
      type="checkbox"
      role="switch"
      :checked="on"
      :disabled="disabled"
      @change="handle"
    />
    <span class="v-toggle__track"><span class="v-toggle__knob"></span></span>
    <span v-if="label" class="v-toggle__label">{{ label }}</span>
  </label>
</template>
