import { useEffect, useId, useRef, useState } from 'react';
import './context-menu.css';

export default function ContextMenu({ items = [], label = '右键打开菜单', onSelect, children }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuRef = useRef(null);
  const id = useId();

  function openAt(x, y) {
    const root = rootRef.current;
    const menu = menuRef.current;
    if (!root || !menu) return;
    const maxX = Math.max(0, root.clientWidth - menu.offsetWidth);
    const maxY = Math.max(0, root.clientHeight - menu.offsetHeight);
    root.style.setProperty('--cx', `${Math.max(0, Math.min(x, maxX))}px`);
    root.style.setProperty('--cy', `${Math.max(0, Math.min(y, maxY))}px`);
    setOpen(true);
    requestAnimationFrame(() => menu.querySelector('.v-ctx__item')?.focus());
  }

  function openCenter() {
    const root = rootRef.current;
    const menu = menuRef.current;
    if (!root || !menu) return;
    openAt((root.clientWidth - menu.offsetWidth) / 2, (root.clientHeight - menu.offsetHeight) / 2);
  }

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  }, [open]);

  function focusItem(dir) {
    const nodes = Array.from(menuRef.current.querySelectorAll('.v-ctx__item'));
    if (!nodes.length) return;
    const current = nodes.indexOf(document.activeElement);
    const next = dir === 'first' ? 0 : dir === 'last' ? nodes.length - 1 : (current + dir + nodes.length) % nodes.length;
    nodes[next]?.focus();
  }

  function onContextMenu(event) {
    event.preventDefault();
    const rect = rootRef.current.getBoundingClientRect();
    openAt(event.clientX - rect.left, event.clientY - rect.top);
  }

  function onKeyDown(event) {
    if (!open) {
      if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) {
        event.preventDefault();
        openCenter();
      }
      return;
    }
    if (event.key === 'Escape') {
      setOpen(false);
      rootRef.current?.focus();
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
      setOpen(false);
    }
  }

  function select(item) {
    setOpen(false);
    onSelect?.(item);
    rootRef.current?.focus();
  }

  return (
    <div
      className={`v-ctx${open ? ' is-open' : ''}`}
      role="group"
      aria-label={label}
      tabIndex={0}
      ref={rootRef}
      onContextMenu={onContextMenu}
      onKeyDown={onKeyDown}
    >
      {children}
      <div className="v-ctx__menu" role="menu" id={id} aria-label={label} tabIndex={-1} ref={menuRef}>
        {items.map((item) => (
          <button
            key={item.label}
            className={`v-ctx__item${item.danger ? ' v-ctx__item--danger' : ''}`}
            type="button"
            role="menuitem"
            onClick={() => select(item)}
          >
            <span>{item.label}</span>
            {item.hint ? <span className="v-ctx__hint">{item.hint}</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
