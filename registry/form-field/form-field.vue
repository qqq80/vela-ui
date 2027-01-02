<script setup>
import { computed, ref } from 'vue';
import './form-field.css';

const props = defineProps({
  label: { type: String, default: '字段名称' },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  required: Boolean,
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '请输入' },
  defaultValue: { type: String, default: '' },
  disabled: Boolean,
});
const emit = defineEmits(['change']);

const uid = Math.random().toString(36).slice(2, 7);
const value = ref(props.defaultValue);
const message = computed(() => props.error || props.hint);
</script>

<template>
  <label
    class="v-field"
    :data-invalid="error ? 'true' : 'false'"
    :data-disabled="disabled ? 'true' : 'false'"
    :data-required="required ? 'true' : 'false'"
  >
    <span class="v-field__head">
      <span class="v-field__label">{{ label }}</span>
      <span v-if="required" class="v-field__req" aria-hidden="true">必填</span>
    </span>
    <input
      class="v-field__input"
      :id="`${uid}-input`"
      :type="type"
      :placeholder="placeholder"
      :value="value"
      :required="required"
      :disabled="disabled"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="message ? `${uid}-msg` : undefined"
      @input="value = $event.target.value; emit('change', value)"
    />
    <span v-if="message" class="v-field__foot">
      <span class="v-field__msg" :id="`${uid}-msg`" :aria-live="error ? 'assertive' : 'polite'">{{ message }}</span>
    </span>
  </label>
</template>
