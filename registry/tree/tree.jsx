import { useId, useState } from 'react';
import './tree.css';

function flatten(items, expanded) {
  const rows = [];
  const walk = (nodes, depth, parent) => {
    nodes.forEach((node) => {
      const children = Array.isArray(node.children) ? node.children : [];
      const hasChildren = children.length > 0;
      const isOpen = hasChildren && expanded.has(node.id);
      rows.push({ node, depth, parent, hasChildren, expanded: isOpen });
      if (isOpen) walk(children, depth + 1, node.id);
    });
  };
  walk(items, 0, null);
  return rows;
}

export default function Tree({
  items = [],
  label = '文件树',
  defaultExpanded = [],
  defaultSelected = '',
  onSelect,
}) {
  const id = useId();
  const [expanded, setExpanded] = useState(() => new Set(defaultExpanded));
  const [selected, setSelected] = useState(defaultSelected);
  const [activeId, setActiveId] = useState(defaultSelected || items[0]?.id || '');

  const rows = flatten(items, expanded);
  const activeKey = rows.some((row) => row.node.id === activeId) ? activeId : rows[0]?.id;
  const activeIndex = rows.findIndex((row) => row.node.id === activeKey);

  function toggle(nodeId) {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  }

  function choose(row) {
    setActiveId(row.node.id);
    setSelected(row.node.id);
    onSelect?.(row.node);
    if (row.hasChildren) toggle(row.node.id);
  }

  function onKeyDown(event) {
    const row = rows[activeIndex];
    if (!row) return;
    const { key } = event;
    if (key === 'ArrowDown') {
      event.preventDefault();
      const next = rows[Math.min(rows.length - 1, activeIndex + 1)];
      if (next) setActiveId(next.node.id);
    } else if (key === 'ArrowUp') {
      event.preventDefault();
      const prev = rows[Math.max(0, activeIndex - 1)];
      if (prev) setActiveId(prev.node.id);
    } else if (key === 'Home') {
      event.preventDefault();
      if (rows[0]) setActiveId(rows[0].node.id);
    } else if (key === 'End') {
      event.preventDefault();
      if (rows.length) setActiveId(rows[rows.length - 1].node.id);
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      if (row.hasChildren && !row.expanded) toggle(row.node.id);
      else if (row.hasChildren && rows[activeIndex + 1]) setActiveId(rows[activeIndex + 1].node.id);
    } else if (key === 'ArrowLeft') {
      event.preventDefault();
      if (row.hasChildren && row.expanded) toggle(row.node.id);
      else if (row.parent) setActiveId(row.parent);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      choose(row);
    }
  }

  return (
    <ul
      className="v-tree"
      role="tree"
      aria-label={label}
      tabIndex={0}
      aria-activedescendant={activeKey ? `${id}-node-${activeKey}` : undefined}
      onKeyDown={onKeyDown}
    >
      {rows.map((row) => (
        <li
          key={row.node.id}
          id={`${id}-node-${row.node.id}`}
          className="v-tree__item"
          role="treeitem"
          aria-level={row.depth + 1}
          aria-expanded={row.hasChildren ? row.expanded : undefined}
          aria-selected={selected === row.node.id}
          data-active={activeKey === row.node.id ? 'true' : 'false'}
          data-leaf={row.hasChildren ? 'false' : 'true'}
          style={{ '--depth': row.depth }}
          onClick={() => choose(row)}
        >
          <span className="v-tree__chevron" aria-hidden="true">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </span>
          <span className="v-tree__label">{row.node.label}</span>
          <span className="v-tree__leaf-dot" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}
