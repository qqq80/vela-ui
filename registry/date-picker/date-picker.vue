<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import './date-picker.css';

const props = defineProps({
  label: { type: String, default: '选择日期' },
  defaultValue: { type: String, default: '' },
  min: { type: String, default: '' },
  max: { type: String, default: '' },
  disabled: Boolean,
});
const emit = defineEmits(['change']);

const pad = (n) => String(n).padStart(2, '0');
const format = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const TODAY = new Date();
const WEEK = ['一', '二', '三', '四', '五', '六', '日'];

function parse(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || '').trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]) - 1;
  const d = Number(match[3]);
  const date = new Date(y, m, d);
  if (date.getFullYear() !== y || date.getMonth() !== m || date.getDate() !== d) return null;
  return { y, m, d };
}

const uid = Math.random().toString(36).slice(2, 7);
const initial = parse(props.defaultValue);
const value = ref(initial ? format(initial.y, initial.m, initial.d) : '');
const text = ref(value.value);
const open = ref(false);
const view = ref({
  y: initial ? initial.y : TODAY.getFullYear(),
  m: initial ? initial.m : TODAY.getMonth(),
});
const rootEl = ref(null);
const inputEl = ref(null);

function allowed(dateStr) {
  if (props.min && dateStr < props.min) return false;
  if (props.max && dateStr > props.max) return false;
  return true;
}

function commit(raw) {
  const parsed = parse(raw);
  if (!parsed) {
    text.value = value.value;
    return;
  }
  const next = format(parsed.y, parsed.m, parsed.d);
  if (!allowed(next)) {
    text.value = value.value;
    return;
  }
  value.value = next;
  text.value = next;
  emit('change', next);
}

function openPanel() {
  if (props.disabled) return;
  const current = parse(value.value);
  view.value = {
    y: current ? current.y : TODAY.getFullYear(),
    m: current ? current.m : TODAY.getMonth(),
  };
  open.value = true;
}

function shift(delta) {
  const next = new Date(view.value.y, view.value.m + delta, 1);
  view.value = { y: next.getFullYear(), m: next.getMonth() };
}

function pick(day) {
  const next = format(view.value.y, view.value.m, day);
  value.value = next;
  text.value = next;
  open.value = false;
  emit('change', next);
  nextTick(() => inputEl.value && inputEl.value.focus());
}

function onBlur() {
  if (text.value !== value.value) commit(text.value);
}

function onKeydown(event) {
  if (event.key === 'Escape' && open.value) {
    event.preventDefault();
    open.value = false;
    text.value = value.value;
  } else if (event.key === 'ArrowDown' && !open.value) {
    event.preventDefault();
    openPanel();
  } else if (event.key === 'Enter' && event.target === inputEl.value) {
    event.preventDefault();
    commit(text.value);
  }
}

function onDocDown(event) {
  if (open.value && rootEl.value && !rootEl.value.contains(event.target)) {
    open.value = false;
    text.value = value.value;
  }
}

onMounted(() => document.addEventListener('pointerdown', onDocDown));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocDown));
</script>

<template>
  <div
    ref="rootEl"
    class="v-date"
    role="group"
    :data-open="open ? 'true' : 'false'"
    :data-disabled="disabled ? 'true' : 'false'"
    @keydown="onKeydown"
  >
    <div class="v-date__field">
      <input
        ref="inputEl"
        class="v-date__input"
        :id="`${uid}-input`"
        type="text"
        role="combobox"
        inputmode="numeric"
        placeholder=" "
        :value="text"
        :disabled="disabled"
        autocomplete="off"
        aria-haspopup="dialog"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-controls="`${uid}-panel`"
        @input="text = $event.target.value"
        @click="open || openPanel()"
        @blur="onBlur"
      />
      <span class="v-date__label" :id="`${uid}-label`">{{ label }}</span>
      <button
        class="v-date__toggle"
        type="button"
        :aria-label="open ? '收起日历' : '打开日历'"
        :aria-controls="`${uid}-panel`"
        :disabled="disabled"
        @click="open ? (open = false) : openPanel()"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="4" width="18" height="17" rx="3" />
          <path d="M8 2v4M16 2v4M3 9h18" />
        </svg>
      </button>
    </div>
    <div
      class="v-date__panel"
      :id="`${uid}-panel`"
      role="dialog"
      :aria-label="`${label}日历`"
      :aria-labelledby="`${uid}-label`"
      :hidden="!open"
    >
      <div class="v-date__head">
        <button class="v-date__nav" type="button" aria-label="上个月" @click="shift(-1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>
        </button>
        <span class="v-date__month">{{ view.y }} 年 {{ view.m + 1 }} 月</span>
        <button class="v-date__nav" type="button" aria-label="下个月" @click="shift(1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
        </button>
      </div>
      <div class="v-date__grid" role="grid" :aria-label="`${view.y} 年 ${view.m + 1} 月`">
        <span v-for="day in WEEK" :key="day" class="v-date__week" aria-hidden="true">{{ day }}</span>
        <span v-for="n in (new Date(view.y, view.m, 1).getDay() + 6) % 7" :key="`blank-${n}`" aria-hidden="true"></span>
        <button
          v-for="day in new Date(view.y, view.m + 1, 0).getDate()"
          :key="day"
          class="v-date__day"
          type="button"
          :aria-label="`${view.y}年${view.m + 1}月${day}日`"
          :aria-pressed="format(view.y, view.m, day) === value ? 'true' : 'false'"
          :aria-current="format(view.y, view.m, day) === format(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate()) ? 'date' : undefined"
          :disabled="!allowed(format(view.y, view.m, day))"
          @click="pick(day)"
        >
          {{ day }}
        </button>
      </div>
    </div>
  </div>
</template>
