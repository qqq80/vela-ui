<script setup>
import { ref } from 'vue';
import './number-stepper.css';

const props = defineProps({
  label: { type: String, default: '数量' },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 99 },
  step: { type: Number, default: 1 },
  defaultValue: { type: Number, default: 1 },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits(['change']);
const clamp = (input) => Math.min(props.max, Math.max(props.min, input));
const value = ref(clamp(props.defaultValue));
const inputEl = ref(null);

function bump(dir) {
  const el = inputEl.value;
  if (!el) return;
  el.classList.remove('is-bump', 'is-bump-down');
  void el.offsetWidth;
  el.classList.add(dir > 0 ? 'is-bump' : 'is-bump-down');
}

function apply(next) {
  if (!Number.isFinite(next)) return;
  const clamped = clamp(next);
  if (inputEl.value) inputEl.value.value = String(clamped);
  if (clamped === value.value) return;
  bump(clamped - value.value);
  value.value = clamped;
  emit('change', clamped);
}

function commit() {
  const raw = inputEl.value ? inputEl.value.value.trim() : '';
  const parsed = raw === '' ? value.value : Number(raw);
  apply(Number.isFinite(parsed) ? parsed : value.value);
}

function onKeydown(event) {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'].includes(event.key)) {
    event.preventDefault();
    const sign = event.key === 'ArrowUp' || event.key === 'PageUp' ? 1 : -1;
    const amount = event.key === 'PageUp' || event.key === 'PageDown' ? props.step * 10 : props.step;
    apply(value.value + sign * amount);
  } else if (event.key === 'Enter') {
    event.preventDefault();
    commit();
    event.currentTarget.select();
  }
}
</script>

<template>
  <div class="v-numstep" role="group" :aria-label="label" :data-disabled="disabled ? 'true' : 'false'">
    <button
      class="v-numstep__btn"
      type="button"
      :aria-label="`减少${label}`"
      :disabled="disabled || value <= min"
      @click="apply(value - step)"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12h14" />
      </svg>
    </button>
    <input
      ref="inputEl"
      class="v-numstep__input"
      type="text"
      inputmode="numeric"
      role="spinbutton"
      :aria-label="label"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="value"
      :value="value"
      :disabled="disabled"
      @focus="$event.target.select()"
      @blur="commit"
      @keydown="onKeydown"
    />
    <button
      class="v-numstep__btn"
      type="button"
      :aria-label="`增加${label}`"
      :disabled="disabled || value >= max"
      @click="apply(value + step)"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12h14M12 5v14" />
      </svg>
    </button>
  </div>
</template>
