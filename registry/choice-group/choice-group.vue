<script setup>
import { ref } from 'vue';
import './choice-group.css';

const props = defineProps({
  legend: { type: String, default: '选择一项' },
  type: { type: String, default: 'radio' },
  name: { type: String, default: '' },
  options: { type: Array, default: () => [] },
  defaultValue: { type: [String, Array], default: undefined },
  disabled: Boolean,
});
const emit = defineEmits(['change']);

const uid = Math.random().toString(36).slice(2, 7);
const groupName = props.name || `v-choice-${uid}`;
const value = ref(
  props.type === 'checkbox'
    ? Array.isArray(props.defaultValue) ? props.defaultValue : []
    : props.defaultValue ?? (props.options[0] && props.options[0].value) ?? '',
);

function isChecked(option) {
  return props.type === 'checkbox' ? value.value.includes(option.value) : value.value === option.value;
}

function toggle(option, checked) {
  if (props.type === 'checkbox') {
    const next = checked
      ? value.value.concat(option.value)
      : value.value.filter((item) => item !== option.value);
    value.value = next;
    emit('change', next);
  } else {
    value.value = option.value;
    emit('change', option.value);
  }
}
</script>

<template>
  <fieldset class="v-choice" :data-type="type" :data-disabled="disabled ? 'true' : 'false'">
    <legend class="v-choice__legend">{{ legend }}</legend>
    <label
      v-for="option in options"
      :key="option.value"
      class="v-choice__item"
      :data-disabled="disabled || option.disabled ? 'true' : 'false'"
    >
      <input
        class="v-choice__input"
        :type="type"
        :name="groupName"
        :value="option.value"
        :checked="isChecked(option)"
        :disabled="disabled || option.disabled"
        @change="toggle(option, $event.target.checked)"
      />
      <span class="v-choice__mark" aria-hidden="true">
        <svg class="v-choice__check" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m5 13 4.5 4.5L19 6.5" />
        </svg>
      </span>
      <span class="v-choice__text">
        <span class="v-choice__label">{{ option.label }}</span>
        <span v-if="option.hint" class="v-choice__hint">{{ option.hint }}</span>
      </span>
    </label>
  </fieldset>
</template>
