<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import './command-palette.css';

const props = defineProps({
  open: Boolean,
  items: { type: Array, default: () => [] },
  placeholder: { type: String, default: '搜索命令或页面' },
  emptyText: { type: String, default: '没有匹配的命令' },
});
const emit = defineEmits(['close', 'select']);

const uid = Math.random().toString(36).slice(2, 7);
const dialogEl = ref(null);
const inputEl = ref(null);
const query = ref('');
const active = ref(0);

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase();
  if (!keyword) return props.items;
  return props.items.filter((item) =>
    `${item.label} ${item.group || ''} ${item.keywords || ''}`.toLowerCase().includes(keyword));
});

const rows = computed(() => {
  const out = [];
  let lastGroup = null;
  filtered.value.forEach((item, index) => {
    if (item.group && item.group !== lastGroup) {
      out.push({ type: 'group', key: `g-${item.group}`, label: item.group });
    }
    lastGroup = item.group || lastGroup;
    out.push({ type: 'item', key: item.id, item, index });
  });
  return out;
});

const activeItem = computed(() => filtered.value[active.value]);

function sync(open) {
  const dialog = dialogEl.value;
  if (!dialog) return;
  if (open && !dialog.open) {
    query.value = '';
    active.value = 0;
    dialog.showModal();
    nextTick(() => {
      if (inputEl.value) inputEl.value.focus();
    });
  } else if (!open && dialog.open) {
    dialog.close();
  }
}

onMounted(() => sync(props.open));
watch(() => props.open, sync);

function move(step) {
  const total = filtered.value.length;
  if (!total) return;
  active.value = (active.value + step + total) % total;
}

function choose(item) {
  emit('select', item);
  emit('close');
}

function onKeydown(event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    move(1);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    move(-1);
  } else if (event.key === 'Enter') {
    event.preventDefault();
    if (activeItem.value) choose(activeItem.value);
  } else if (event.key === 'Home') {
    event.preventDefault();
    active.value = 0;
  } else if (event.key === 'End') {
    event.preventDefault();
    active.value = filtered.value.length - 1;
  }
}
</script>

<template>
  <dialog
    ref="dialogEl"
    class="v-cmd"
    aria-label="命令面板"
    @cancel.prevent="emit('close')"
    @click="(event) => { if (event.target === dialogEl) emit('close'); }"
  >
    <div class="v-cmd__panel">
      <div class="v-cmd__search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref="inputEl"
          class="v-cmd__input"
          type="text"
          role="combobox"
          aria-expanded="true"
          :aria-controls="`${uid}-list`"
          aria-autocomplete="list"
          :aria-activedescendant="activeItem ? `${uid}-opt-${active}` : undefined"
          :placeholder="placeholder"
          :value="query"
          @input="query = $event.target.value; active = 0"
          @keydown="onKeydown"
        />
        <kbd class="v-cmd__kbd">Esc</kbd>
      </div>
      <ul class="v-cmd__list" :id="`${uid}-list`" role="listbox" aria-label="命令列表">
        <template v-for="row in rows" :key="row.key">
          <li v-if="row.type === 'group'" class="v-cmd__group" role="presentation">{{ row.label }}</li>
          <li
            v-else
            :id="`${uid}-opt-${row.index}`"
            class="v-cmd__item"
            role="option"
            :aria-selected="row.index === active ? 'true' : 'false'"
            :data-active="row.index === active ? 'true' : 'false'"
            @pointermove="active = row.index"
            @click="choose(row.item)"
          >
            <span class="v-cmd__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m5 7 5 5-5 5M13 17h6" />
              </svg>
            </span>
            <span class="v-cmd__text">
              <span class="v-cmd__label">{{ row.item.label }}</span>
              <span v-if="row.item.hint" class="v-cmd__hint">{{ row.item.hint }}</span>
            </span>
            <kbd v-if="row.item.shortcut" class="v-cmd__kbd">{{ row.item.shortcut }}</kbd>
          </li>
        </template>
        <li v-if="filtered.length === 0" class="v-cmd__empty" role="presentation">{{ emptyText }}</li>
      </ul>
      <div class="v-cmd__foot">
        <span><kbd class="v-cmd__kbd">↑</kbd><kbd class="v-cmd__kbd">↓</kbd> 选择</span>
        <span><kbd class="v-cmd__kbd">↵</kbd> 执行</span>
        <span><kbd class="v-cmd__kbd">Esc</kbd> 关闭</span>
      </div>
    </div>
  </dialog>
</template>
