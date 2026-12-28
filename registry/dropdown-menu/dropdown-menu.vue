<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import './dropdown-menu.css';

const props = defineProps({
  label: { type: String, default: '更多操作' },
  items: { type: Array, default: () => [] },
  defaultOpen: { type: Boolean, default: false },
});
const emit = defineEmits(['select']);
const uid = `v-menu-${Math.random().toString(36).slice(2, 8)}`;
const open = ref(props.defaultOpen);
const root = ref(null);
const trigger = ref(null);

function onDoc(event) {
  if (open.value && root.value && !root.value.contains(event.target)) open.value = false;
}

function focusItem(dir) {
  const nodes = Array.from(root.value.querySelectorAll('.v-menu__item'));
  const current = nodes.indexOf(document.activeElement);
  const next = dir === 'first' ? 0 : dir === 'last' ? nodes.length - 1 : (current + dir + nodes.length) % nodes.length;
  nodes[next]?.focus();
}

function onKey(event) {
  if (event.key === 'Escape') {
    open.value = false;
    trigger.value?.focus();
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    if (open.value) focusItem(1);
    else open.value = true;
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    focusItem(-1);
  } else if (event.key === 'Home') {
    event.preventDefault();
    focusItem('first');
  } else if (event.key === 'End') {
    event.preventDefault();
    focusItem('last');
  }
}

function select(item) {
  open.value = false;
  emit('select', item);
  trigger.value?.focus();
}

onMounted(() => document.addEventListener('pointerdown', onDoc));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDoc));
</script>

<template>
  <div class="v-menu" :class="{ 'is-open': open }" ref="root" @keydown="onKey">
    <button
      class="v-menu__trigger"
      type="button"
      ref="trigger"
      aria-haspopup="menu"
      :aria-expanded="open"
      :aria-controls="uid"
      @click="open = !open"
    >
      {{ label }}
      <svg class="v-menu__chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
    </button>
    <div class="v-menu__list" role="menu" :id="uid" :aria-label="label">
      <button
        v-for="item in items"
        :key="item.label"
        class="v-menu__item"
        :class="{ 'v-menu__item--danger': item.danger }"
        type="button"
        role="menuitem"
        @click="select(item)"
      >
        <span>{{ item.label }}</span>
        <span v-if="item.hint" class="v-menu__hint">{{ item.hint }}</span>
      </button>
    </div>
  </div>
</template>
