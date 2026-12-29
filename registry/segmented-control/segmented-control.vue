<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import './segmented-control.css';

const props = defineProps({
  options: { type: Array, default: () => [] },
  value: { type: String, default: null },
  defaultValue: { type: String, default: null },
  label: { type: String, default: '选项' },
  size: { type: String, default: 'default' },
});
const emit = defineEmits(['update:value', 'change']);
const items = () => props.options.map((o) => (typeof o === 'string' ? { label: o, value: o } : o));
const inner = ref(props.defaultValue ?? items()[0]?.value);
const current = () => (props.value === null ? inner.value : props.value);
const index = () => Math.max(0, items().findIndex((item) => item.value === current()));
const pill = ref(null);
const btns = ref([]);

function setBtn(el, i) {
  if (el) btns.value[i] = el;
}

function place() {
  const active = btns.value[index()];
  const node = pill.value;
  if (!active || !node) return;
  node.style.setProperty('--x', `${active.offsetLeft}px`);
  node.style.setProperty('--w', `${active.offsetWidth}px`);
}

function select(i, focus) {
  const item = items()[i];
  if (!item) return;
  if (props.value === null) inner.value = item.value;
  emit('update:value', item.value);
  emit('change', item.value);
  if (focus) nextTick(() => btns.value[i]?.focus());
}

function onKeydown(event) {
  const list = items();
  if (!list.length) return;
  const i = index();
  let next = i;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (i + 1) % list.length;
  else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (i - 1 + list.length) % list.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = list.length - 1;
  else return;
  event.preventDefault();
  select(next, true);
}

watch([() => props.value, () => props.options.length], () => nextTick(place));
onMounted(() => {
  nextTick(place);
  window.addEventListener('resize', place);
});
onBeforeUnmount(() => window.removeEventListener('resize', place));
</script>

<template>
  <div class="v-seg" :data-size="size">
    <div class="v-seg__list" role="radiogroup" :aria-label="label">
      <span class="v-seg__pill" aria-hidden="true" ref="pill"></span>
      <button
        v-for="(item, i) in items()"
        :key="item.value ?? item.label"
        :ref="(el) => setBtn(el, i)"
        class="v-seg__btn"
        type="button"
        role="radio"
        :aria-checked="i === index()"
        :tabindex="i === index() ? 0 : -1"
        @click="select(i)"
        @keydown="onKeydown"
      >
        {{ item.label }}
      </button>
    </div>
  </div>
</template>
