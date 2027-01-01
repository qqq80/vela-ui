<script setup>
import { useId } from 'vue';
import './text-field.css';

const uid = useId();

defineProps({
  label: { type: String, default: '' },
  type: { type: String, default: 'text' },
  defaultValue: { type: String, default: '' },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  variant: { type: String, default: 'default' },
});
const emit = defineEmits(['change']);
</script>

<template>
  <label
    class="v-field"
    :data-variant="variant"
    :data-invalid="error ? 'true' : 'false'"
    :data-disabled="disabled ? 'true' : 'false'"
  >
    <span class="v-field__control">
      <input
        class="v-field__input"
        :type="type"
        placeholder=" "
        :value="defaultValue"
        :disabled="disabled"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error || hint ? uid : undefined"
        @input="emit('change', $event.target.value)"
      />
      <span class="v-field__label">{{ label }}</span>
    </span>
    <span v-if="error || hint" class="v-field__msg" :id="uid" :role="error ? 'alert' : undefined">
      {{ error || hint }}
    </span>
  </label>
</template>
