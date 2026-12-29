<script setup>
import { ref } from 'vue';
import './pin-input.css';

const props = defineProps({
  length: { type: Number, default: 4 },
  defaultValue: { type: String, default: '' },
  label: { type: String, default: '验证码' },
});
const emit = defineEmits(['complete']);
const digits = ref(Array.from({ length: props.length }, (_, i) => props.defaultValue[i] || ''));
const cells = ref([]);

function setCell(el, i) {
  if (el) cells.value[i] = el;
}

function commit(next, focus) {
  digits.value = next;
  if (focus !== undefined) cells.value[focus]?.focus();
  if (next.every(Boolean)) emit('complete', next.join(''));
}

function onInput(i, event) {
  const clean = event.target.value.replace(/\D/g, '');
  if (clean.length > 1) {
    const next = digits.value.slice();
    clean.slice(0, props.length - i).split('').forEach((ch, k) => (next[i + k] = ch));
    commit(next, Math.min(i + clean.length, props.length - 1));
    return;
  }
  const next = digits.value.slice();
  next[i] = clean;
  commit(next, clean && i < props.length - 1 ? i + 1 : undefined);
}

function onKey(i, event) {
  if (event.key === 'Backspace' && !digits.value[i] && i > 0) cells.value[i - 1]?.focus();
  else if (event.key === 'ArrowLeft' && i > 0) cells.value[i - 1]?.focus();
  else if (event.key === 'ArrowRight' && i < props.length - 1) cells.value[i + 1]?.focus();
}

function onPaste(i, event) {
  const text = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, props.length - i);
  if (!text) return;
  event.preventDefault();
  const next = digits.value.slice();
  text.split('').forEach((ch, k) => (next[i + k] = ch));
  commit(next, Math.min(i + text.length, props.length - 1));
}
</script>

<template>
  <div class="v-pin" role="group" :aria-label="`${label}，${length} 位`" :data-complete="String(digits.every(Boolean))">
    <input
      v-for="(digit, i) in digits"
      :key="i"
      :ref="(el) => setCell(el, i)"
      class="v-pin__cell"
      type="text"
      inputmode="numeric"
      :autocomplete="i === 0 ? 'one-time-code' : 'off'"
      maxlength="1"
      placeholder=" "
      :aria-label="`第 ${i + 1} 位`"
      :value="digit"
      @input="onInput(i, $event)"
      @keydown="onKey(i, $event)"
      @paste="onPaste(i, $event)"
      @focus="$event.target.select()"
    />
  </div>
</template>
