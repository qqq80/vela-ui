import { useCallback, useEffect, useRef, useState } from 'react';
import './drawer-sheet.css';

function tokenMs(name, fallback) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return raw.endsWith('ms') ? n : n * 1000;
}

export default function DrawerSheet({
  open,
  onClose,
  title = '筛选',
  side = 'right',
  cancelLabel = '重置',
  confirmLabel = '应用筛选',
  onConfirm,
  children,
}) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef(null);

  useEffect(() => {
    let timer;
    if (open) {
      setMounted(true);
      requestAnimationFrame(() => setVisible(true));
    } else {
      setVisible(false);
      const exit = Math.max(tokenMs('--v-dur-3', 380), tokenMs('--v-dur-2', 220)) + 16;
      timer = setTimeout(() => setMounted(false), exit);
    }
    return () => clearTimeout(timer);
  }, [open]);

  const close = useCallback(() => onClose?.(), [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    panelRef.current?.querySelector('button')?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') close();
      else if (event.key === 'Tab') {
        const items = panelRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!items?.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  if (!mounted) return null;

  return (
    <div className={`v-drawer${visible ? ' is-open' : ''}`} data-side={side}>
      <div className="v-drawer__scrim" role="presentation" onClick={close} />
      <aside className="v-drawer__panel" role="dialog" aria-modal="true" aria-label={title} ref={panelRef}>
        <header className="v-drawer__head">
          <h2 className="v-drawer__title">{title}</h2>
          <button className="v-drawer__close" type="button" aria-label="关闭抽屉" onClick={close}>
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2 2l10 10M12 2L2 12" />
            </svg>
          </button>
        </header>
        <div className="v-drawer__body">{children}</div>
        <footer className="v-drawer__foot">
          <button className="v-drawer__btn" type="button" onClick={close}>
            {cancelLabel}
          </button>
          <button
            className="v-drawer__btn v-drawer__btn--accent"
            type="button"
            onClick={() => {
              onConfirm?.();
              close();
            }}
          >
            {confirmLabel}
          </button>
        </footer>
      </aside>
    </div>
  );
}
