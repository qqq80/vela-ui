<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import './context-menu.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  label: { type: String, default: '右键打开菜单' },
});
const emit = defineEmits(['select']);
const uid = `v-ctx-${Math.random().toString(36).slice(2, 8)}`;
const open = ref(false);
const root = ref(null);
const menu = ref(null);

function openAt(x, y) {
  const el = root.value;
  const box = menu.value;
  if (!el || !box) return;
  const maxX = Math.max(0, el.clientWidth - box.offsetWidth);
  const maxY = Math.max(0, el.clientHeight - box.offsetHeight);
  el.style.setProperty('--cx', `${Math.max(0, Math.min(x, maxX))}px`);
  el.style.setProperty('--cy', `${Math.max(0, Math.min(y, maxY))}px`);
  open.value = true;
  requestAnimationFrame(() => box.querySelector('.v-ctx__item')?.focus());
}

function onContextMenu(event) {
  event.preventDefault();
  const rect = root.value.getBoundingClientRect();
  openAt(event.clientX - rect.left, event.clientY - rect.top);
}

function focusItem(dir) {
  const nodes = Array.from(menu.value.querySelectorAll('.v-ctx__item'));
  if (!nodes.length) return;
  const current = nodes.indexOf(document.activeElement);
  const next = dir === 'first' ? 0 : dir === 'last' ? nodes.length - 1 : (current + dir + nodes.length) % nodes.length;
  nodes[next]?.focus();
}

function onKey(event) {
  if (!open.value) {
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
      event.preventDefault();
      const el = root.value;
      const box = menu.value;
      openAt((el.clientWidth - box.offsetWidth) / 2, (el.clientHeight - box.offsetHeight) / 2);
    }
    return;
  }
  if (event.key === 'Escape') {
    open.value = false;
    root.value?.focus();
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    focusItem(1);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    focusItem(-1);
  } else if (event.key === 'Home') {
    event.preventDefault();
    focusItem('first');
  } else if (event.key === 'End') {
    event.preventDefault();
    focusItem('last');
  } else if (event.key === 'Tab') {
    open.value = false;
  }
}

function select(item) {
  open.value = false;
  emit('select', item);
  root.value?.focus();
}

function onDoc(event) {
  if (open.value && root.value && !root.value.contains(event.target)) open.value = false;
}

onMounted(() => document.addEventListener('pointerdown', onDoc));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDoc));
</script>

<template>
  <div
    class="v-ctx"
    :class="{ 'is-open': open }"
    role="group"
    :aria-label="label"
    tabindex="0"
    ref="root"
    @contextmenu="onContextMenu"
    @keydown="onKey"
  >
    <slot></slot>
    <div class="v-ctx__menu" role="menu" :id="uid" :aria-label="label" tabindex="-1" ref="menu">
      <button
        v-for="item in items"
        :key="item.label"
        class="v-ctx__item"
        :class="{ 'v-ctx__item--danger': item.danger }"
        type="button"
        role="menuitem"
        @click="select(item)"
      >
        <span>{{ item.label }}</span>
        <span v-if="item.hint" class="v-ctx__hint">{{ item.hint }}</span>
      </button>
    </div>
  </div>
</template>
