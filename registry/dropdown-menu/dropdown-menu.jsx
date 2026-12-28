import { useEffect, useId, useRef, useState } from 'react';
import './dropdown-menu.css';

export default function DropdownMenu({ label = '更多操作', items = [], defaultOpen = false, onSelect }) {
  const [open, setOpen] = useState(defaultOpen);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  }, [open]);

  function focusItem(dir) {
    const nodes = Array.from(rootRef.current.querySelectorAll('.v-menu__item'));
    const current = nodes.indexOf(document.activeElement);
    const next = dir === 'first' ? 0 : dir === 'last' ? nodes.length - 1 : (current + dir + nodes.length) % nodes.length;
    nodes[next]?.focus();
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (open) focusItem(1);
      else setOpen(true);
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

  return (
    <div className={`v-menu${open ? ' is-open' : ''}`} ref={rootRef} onKeyDown={onKeyDown}>
      <button
        className="v-menu__trigger"
        type="button"
        ref={triggerRef}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {label}
        <svg className="v-menu__chevron" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>
      <div className="v-menu__list" role="menu" id={id} aria-label={label}>
        {items.map((item) => (
          <button
            key={item.label}
            className={`v-menu__item${item.danger ? ' v-menu__item--danger' : ''}`}
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onSelect?.(item);
              triggerRef.current?.focus();
            }}
          >
            <span>{item.label}</span>
            {item.hint ? <span className="v-menu__hint">{item.hint}</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
