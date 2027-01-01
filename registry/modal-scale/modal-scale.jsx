import { useCallback, useEffect, useRef, useState } from 'react';
import './modal-scale.css';

function tokenMs(name, fallback) {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return raw.endsWith('ms') ? n : n * 1000;
}

export default function ModalScale({
  open,
  onClose,
  title,
  children,
  confirmLabel = '确认',
  cancelLabel = '取消',
}) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef(null);
  const lastFocused = useRef(null);

  useEffect(() => {
    let timer;
    let frame;
    if (open) {
      lastFocused.current = document.activeElement;
      setMounted(true);
      frame = requestAnimationFrame(() => {
        setVisible(true);
        panelRef.current?.querySelector('button')?.focus();
      });
      document.body.style.overflow = 'hidden';
    } else {
      setVisible(false);
      const exit = Math.max(tokenMs('--v-dur-3', 380), tokenMs('--v-dur-2', 220)) + 16;
      timer = setTimeout(() => setMounted(false), exit);
      document.body.style.overflow = '';
      const prev = lastFocused.current;
      if (prev && typeof prev.focus === 'function') prev.focus();
    }
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      document.body.style.overflow = '';
    };
  }, [open]);

  const close = useCallback(() => onClose?.(), [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        close();
      } else if (event.key === 'Tab') {
        const panel = panelRef.current;
        const items = panel?.querySelectorAll(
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
    <div className={`v-modal${visible ? ' is-open' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="v-modal__scrim" role="presentation" onClick={close} />
      <div className="v-modal__panel" ref={panelRef}>
        {title ? <h3 className="v-modal__title">{title}</h3> : null}
        <div className="v-modal__body">{children}</div>
        <div className="v-modal__actions">
          <button className="v-modal__btn" type="button" onClick={close}>
            {cancelLabel}
          </button>
          <button className="v-modal__btn v-modal__btn--accent" type="button" onClick={close}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
