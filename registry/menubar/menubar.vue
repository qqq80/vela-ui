<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import './menubar.css';

const props = defineProps({
  menus: { type: Array, default: () => [] },
  label: { type: String, default: '应用菜单' },
});
const emit = defineEmits(['select']);

const uid = Math.random().toString(36).slice(2, 7);
const rootEl = ref(null);
const open = ref(null);
const active = ref(0);

function focusTrigger(index) {
  const root = rootEl.value;
  if (!root) return;
  const el = root.querySelectorAll('.v-menubar__trigger')[index];
  if (el) el.focus();
}

function focusMenu(index) {
  const root = rootEl.value;
  if (!root) return;
  const el = root.querySelectorAll('.v-menubar__list')[index];
  if (el) el.focus();
}

function openMenu(index) {
  active.value = 0;
  open.value = index;
}

function closeMenu(index) {
  open.value = null;
  focusTrigger(index);
}

function choose(menuIndex, item) {
  open.value = null;
  emit('select', item, props.menus[menuIndex]);
  focusTrigger(menuIndex);
}

function onTriggerKey(event, index) {
  const key = event.key;
  if (key === 'ArrowDown' || key === 'Enter' || key === ' ') {
    event.preventDefault();
    if (open.value === index) focusMenu(index);
    else openMenu(index);
  } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
    event.preventDefault();
    const dir = key === 'ArrowRight' ? 1 : -1;
    const next = (index + dir + props.menus.length) % props.menus.length;
    if (open.value !== null) openMenu(next);
    else focusTrigger(next);
  } else if (key === 'Escape' && open.value === index) {
    event.preventDefault();
    open.value = null;
  }
}

function onMenuKey(event, menuIndex) {
  const key = event.key;
  const items = (props.menus[menuIndex] && props.menus[menuIndex].items) || [];
  if (key === 'ArrowDown') {
    event.preventDefault();
    active.value = (active.value + 1) % items.length;
  } else if (key === 'ArrowUp') {
    event.preventDefault();
    active.value = (active.value - 1 + items.length) % items.length;
  } else if (key === 'Home') {
    event.preventDefault();
    active.value = 0;
  } else if (key === 'End') {
    event.preventDefault();
    active.value = items.length - 1;
  } else if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    const item = items[active.value];
    if (item) choose(menuIndex, item);
  } else if (key === 'Escape') {
    event.preventDefault();
    closeMenu(menuIndex);
  } else if (key === 'Tab') {
    open.value = null;
  } else if (key === 'ArrowRight' || key === 'ArrowLeft') {
    event.preventDefault();
    const dir = key === 'ArrowRight' ? 1 : -1;
    openMenu((menuIndex + dir + props.menus.length) % props.menus.length);
  }
}

function onDocDown(event) {
  if (open.value !== null && rootEl.value && !rootEl.value.contains(event.target)) open.value = null;
}

watch(open, async (value) => {
  if (value === null) return;
  await nextTick();
  focusMenu(value);
});

onMounted(() => document.addEventListener('pointerdown', onDocDown));
onBeforeUnmount(() => document.removeEventListener('pointerdown', onDocDown));
</script>

<template>
  <div ref="rootEl" class="v-menubar" role="menubar" :aria-label="label">
    <div v-for="(menu, index) in menus" :key="menu.label" class="v-menubar__menu">
      <button
        class="v-menubar__trigger"
        type="button"
        role="menuitem"
        :id="`${uid}-trigger-${index}`"
        aria-haspopup="menu"
        :aria-expanded="open === index ? 'true' : 'false'"
        :aria-controls="`${uid}-list-${index}`"
        @click="open === index ? (open = null) : openMenu(index)"
        @keydown="onTriggerKey($event, index)"
      >
        {{ menu.label }}
      </button>
      <div
        class="v-menubar__list"
        :id="`${uid}-list-${index}`"
        role="menu"
        :aria-labelledby="`${uid}-trigger-${index}`"
        :aria-activedescendant="open === index && menu.items[active] ? `${uid}-item-${index}-${active}` : undefined"
        tabindex="-1"
        :hidden="open !== index"
        @keydown="onMenuKey($event, index)"
      >
        <button
          v-for="(item, itemIndex) in menu.items"
          :key="item.label"
          class="v-menubar__item"
          :id="`${uid}-item-${index}-${itemIndex}`"
          type="button"
          role="menuitem"
          tabindex="-1"
          :data-active="itemIndex === active ? 'true' : 'false'"
          @pointermove="active = itemIndex"
          @click="choose(index, item)"
        >
          <span>{{ item.label }}</span>
          <span v-if="item.shortcut" class="v-menubar__key">{{ item.shortcut }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
