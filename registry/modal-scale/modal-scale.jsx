import { useCallback, useEffect, useRef, useState } from 'react';
import './modal-scale.css';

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

  useEffect(() => {
    let timer;
    if (open) {
      setMounted(true);
      requestAnimationFrame(() => setVisible(true));
      document.body.style.overflow = 'hidden';
    } else {
      setVisible(false);
      timer = setTimeout(() => setMounted(false), 420);
      document.body.style.overflow = '';
    }
    return () => clearTimeout(timer);
  }, [open]);

  const close = useCallback(() => onClose?.(), [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const first = panelRef.current?.querySelector('button');
    first?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, close]);

  if (!mounted) return null;

  return (
    <div className={`v-modal${visible ? ' is-open' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="v-modal__scrim" onClick={close} />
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
