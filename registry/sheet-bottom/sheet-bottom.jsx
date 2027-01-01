import { useEffect, useRef } from 'react';
import './sheet-bottom.css';

export default function SheetBottom({ open = false, title = '', variant = 'default', children, onclose }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  return (
    <div className="v-sheet" data-open={open} data-variant={variant} aria-hidden={open ? undefined : 'true'}>
      <div className="v-sheet__scrim" role="presentation" onClick={() => onclose?.()} />
      <div
        ref={panelRef}
        className="v-sheet__panel"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onKeyDown={(event) => event.key === 'Escape' && onclose?.()}
      >
        <div className="v-sheet__grip" aria-hidden="true" />
        <div className="v-sheet__head">
          <h2 className="v-sheet__title">{title}</h2>
          <button type="button" className="v-sheet__close" aria-label="关闭" onClick={() => onclose?.()}>
            <svg viewBox="0 0 14 14" width="12" height="12" aria-hidden="true"><path d="M2 2l10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="v-sheet__body">{children}</div>
      </div>
    </div>
  );
}
