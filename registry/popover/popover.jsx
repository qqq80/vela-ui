import { useEffect, useId, useRef, useState } from 'react';
import './popover.css';

export default function Popover({ label = '打开', side = 'bottom', defaultOpen = false, open, onOpenChange, children }) {
  const [inner, setInner] = useState(defaultOpen);
  const isOpen = open === undefined ? inner : open;
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const id = useId();

  function set(next) {
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  }

  useEffect(() => {
    if (!isOpen) return undefined;
    panelRef.current?.focus();
    const onDoc = (event) => {
      if (!rootRef.current?.contains(event.target)) set(false);
    };
    document.addEventListener('pointerdown', onDoc);
    return () => document.removeEventListener('pointerdown', onDoc);
  }, [isOpen]);

  function onKeyDown(event) {
    if (event.key === 'Escape' && isOpen) {
      set(false);
      triggerRef.current?.focus();
    }
  }

  return (
    <div
      className={`v-pop${isOpen ? ' is-open' : ''}`}
      data-side={side}
      ref={rootRef}
      onKeyDown={onKeyDown}
    >
      <button
        className="v-pop__trigger"
        type="button"
        ref={triggerRef}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => set(!isOpen)}
      >
        {label}
        <svg className="v-pop__chevron" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>
      <div className="v-pop__panel" id={id} role="dialog" aria-label={label} tabIndex={-1} ref={panelRef}>
        {children}
      </div>
    </div>
  );
}
