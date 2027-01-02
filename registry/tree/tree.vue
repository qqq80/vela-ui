<script setup>
import { computed, ref } from 'vue';
import './tree.css';

const props = defineProps({
  items: { type: Array, default: () => [] },
  label: { type: String, default: '文件树' },
  defaultExpanded: { type: Array, default: () => [] },
  defaultSelected: { type: String, default: '' },
});
const emit = defineEmits(['select']);

const uid = Math.random().toString(36).slice(2, 7);
const expanded = ref(new Set(props.defaultExpanded));
const selected = ref(props.defaultSelected);
const activeId = ref(props.defaultSelected || (props.items[0] && props.items[0].id) || '');

function flatten(items, open) {
  const rows = [];
  const walk = (nodes, depth, parent) => {
    nodes.forEach((node) => {
      const children = Array.isArray(node.children) ? node.children : [];
      const hasChildren = children.length > 0;
      const isOpen = hasChildren && open.has(node.id);
      rows.push({ node, depth, parent, hasChildren, expanded: isOpen });
      if (isOpen) walk(children, depth + 1, node.id);
    });
  };
  walk(items, 0, null);
  return rows;
}

const rows = computed(() => flatten(props.items, expanded.value));
const activeKey = computed(() =>
  rows.value.some((row) => row.node.id === activeId.value) ? activeId.value : rows.value[0] && rows.value[0].node.id);
const activeIndex = computed(() => rows.value.findIndex((row) => row.node.id === activeKey.value));

function toggle(nodeId) {
  const next = new Set(expanded.value);
  if (next.has(nodeId)) next.delete(nodeId);
  else next.add(nodeId);
  expanded.value = next;
}

function choose(row) {
  activeId.value = row.node.id;
  selected.value = row.node.id;
  emit('select', row.node);
  if (row.hasChildren) toggle(row.node.id);
}

function onKeydown(event) {
  const row = rows.value[activeIndex.value];
  if (!row) return;
  const key = event.key;
  if (key === 'ArrowDown') {
    event.preventDefault();
    const next = rows.value[Math.min(rows.value.length - 1, activeIndex.value + 1)];
    if (next) activeId.value = next.node.id;
  } else if (key === 'ArrowUp') {
    event.preventDefault();
    const prev = rows.value[Math.max(0, activeIndex.value - 1)];
    if (prev) activeId.value = prev.node.id;
  } else if (key === 'Home') {
    event.preventDefault();
    if (rows.value[0]) activeId.value = rows.value[0].node.id;
  } else if (key === 'End') {
    event.preventDefault();
    if (rows.value.length) activeId.value = rows.value[rows.value.length - 1].node.id;
  } else if (key === 'ArrowRight') {
    event.preventDefault();
    if (row.hasChildren && !row.expanded) toggle(row.node.id);
    else if (row.hasChildren && rows.value[activeIndex.value + 1]) activeId.value = rows.value[activeIndex.value + 1].node.id;
  } else if (key === 'ArrowLeft') {
    event.preventDefault();
    if (row.hasChildren && row.expanded) toggle(row.node.id);
    else if (row.parent) activeId.value = row.parent;
  } else if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    choose(row);
  }
}
</script>

<template>
  <ul
    class="v-tree"
    role="tree"
    :aria-label="label"
    tabindex="0"
    :aria-activedescendant="activeKey ? `${uid}-node-${activeKey}` : undefined"
    @keydown="onKeydown"
  >
    <li
      v-for="row in rows"
      :key="row.node.id"
      :id="`${uid}-node-${row.node.id}`"
      class="v-tree__item"
      role="treeitem"
      :aria-level="row.depth + 1"
      :aria-expanded="row.hasChildren ? row.expanded : undefined"
      :aria-selected="selected === row.node.id ? 'true' : 'false'"
      :data-active="activeKey === row.node.id ? 'true' : 'false'"
      :data-leaf="row.hasChildren ? 'false' : 'true'"
      :style="{ '--depth': row.depth }"
      @click="choose(row)"
    >
      <span class="v-tree__chevron" aria-hidden="true">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
      </span>
      <span class="v-tree__label">{{ row.node.label }}</span>
      <span class="v-tree__leaf-dot" aria-hidden="true"></span>
    </li>
  </ul>
</template>
