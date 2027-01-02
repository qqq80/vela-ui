<script>
  import { untrack } from 'svelte';
  import './tree.css';

  let {
    items = [],
    label = '文件树',
    defaultExpanded = [],
    defaultSelected = '',
    onselect,
  } = $props();

  const uid = Math.random().toString(36).slice(2, 7);
  let expanded = $state(untrack(() => [...defaultExpanded]));
  let selected = $state(untrack(() => defaultSelected));
  let activeId = $state(untrack(() => defaultSelected || items[0]?.id || ''));

  function flatten(nodes, open) {
    const rows = [];
    const walk = (list, depth, parent) => {
      list.forEach((node) => {
        const children = Array.isArray(node.children) ? node.children : [];
        const hasChildren = children.length > 0;
        const isOpen = hasChildren && open.includes(node.id);
        rows.push({ node, depth, parent, hasChildren, expanded: isOpen });
        if (isOpen) walk(children, depth + 1, node.id);
      });
    };
    walk(nodes, 0, null);
    return rows;
  }

  let rows = $derived(flatten(items, expanded));
  let activeKey = $derived(rows.some((row) => row.node.id === activeId) ? activeId : rows[0]?.id);
  let activeIndex = $derived(rows.findIndex((row) => row.node.id === activeKey));

  function toggle(nodeId) {
    expanded = expanded.includes(nodeId)
      ? expanded.filter((item) => item !== nodeId)
      : [...expanded, nodeId];
  }

  function choose(row) {
    activeId = row.node.id;
    selected = row.node.id;
    onselect?.(row.node);
    if (row.hasChildren) toggle(row.node.id);
  }

  function onKeydown(event) {
    const row = rows[activeIndex];
    if (!row) return;
    const key = event.key;
    if (key === 'ArrowDown') {
      event.preventDefault();
      const next = rows[Math.min(rows.length - 1, activeIndex + 1)];
      if (next) activeId = next.node.id;
    } else if (key === 'ArrowUp') {
      event.preventDefault();
      const prev = rows[Math.max(0, activeIndex - 1)];
      if (prev) activeId = prev.node.id;
    } else if (key === 'Home') {
      event.preventDefault();
      if (rows[0]) activeId = rows[0].node.id;
    } else if (key === 'End') {
      event.preventDefault();
      if (rows.length) activeId = rows[rows.length - 1].node.id;
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      if (row.hasChildren && !row.expanded) toggle(row.node.id);
      else if (row.hasChildren && rows[activeIndex + 1]) activeId = rows[activeIndex + 1].node.id;
    } else if (key === 'ArrowLeft') {
      event.preventDefault();
      if (row.hasChildren && row.expanded) toggle(row.node.id);
      else if (row.parent) activeId = row.parent;
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      choose(row);
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events (keyboard is handled on the tree container, per ARIA tree pattern) -->
<ul
  class="v-tree"
  role="tree"
  aria-label={label}
  tabindex="0"
  aria-activedescendant={activeKey ? `${uid}-node-${activeKey}` : undefined}
  onkeydown={onKeydown}
>
  {#each rows as row (row.node.id)}
    <li
      id={`${uid}-node-${row.node.id}`}
      class="v-tree__item"
      role="treeitem"
      aria-level={row.depth + 1}
      aria-expanded={row.hasChildren ? row.expanded : undefined}
      aria-selected={selected === row.node.id ? 'true' : 'false'}
      data-active={activeKey === row.node.id ? 'true' : 'false'}
      data-leaf={row.hasChildren ? 'false' : 'true'}
      style={`--depth: ${row.depth}`}
      onclick={() => choose(row)}
    >
      <span class="v-tree__chevron" aria-hidden="true">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
      </span>
      <span class="v-tree__label">{row.node.label}</span>
      <span class="v-tree__leaf-dot" aria-hidden="true"></span>
    </li>
  {/each}
</ul>
