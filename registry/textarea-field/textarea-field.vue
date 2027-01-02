<script setup>
import { computed, ref } from 'vue';
import './textarea-field.css';

const props = defineProps({
  label: { type: String, default: '备注' },
  defaultValue: { type: String, default: '' },
  rows: { type: Number, default: 3 },
  maxLength: { type: Number, default: 200 },
  hint: { type: String, default: '' },
  error: { type: String, default: '' },
  disabled: Boolean,
});
const emit = defineEmits(['change']);

const uid = Math.random().toString(36).slice(2, 7);
const length = ref(props.defaultValue.length);
const message = computed(() => props.error || props.hint);

function onInput(event) {
  length.value = event.target.value.length;
  emit('change', event.target.value);
}
</script>

<template>
  <label class="v-area" :data-invalid="error ? 'true' : 'false'" :data-disabled="disabled ? 'true' : 'false'">
    <span class="v-area__control">
      <textarea
        class="v-area__input"
        placeholder=" "
        :rows="rows"
        :maxlength="maxLength"
        :value="defaultValue"
        :disabled="disabled"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="message ? `${uid}-msg` : undefined"
        @input="onInput"
      ></textarea>
      <span class="v-area__label">{{ label }}</span>
    </span>
    <span class="v-area__foot">
      <span class="v-area__msg" :id="`${uid}-msg`" :role="error ? 'alert' : undefined">{{ message }}</span>
      <span
        v-if="maxLength"
        class="v-area__count"
        :data-limit="length >= maxLength ? 'true' : 'false'"
        aria-hidden="true"
      >
        {{ length }} / {{ maxLength }}
      </span>
    </span>
  </label>
</template>
