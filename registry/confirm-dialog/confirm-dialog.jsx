import { useEffect, useId, useRef } from 'react';
import './confirm-dialog.css';

export default function ConfirmDialog({
  open = false,
  title = '确认操作',
  description = '',
  confirmLabel = '确认',
  cancelLabel = '取消',
  danger = false,
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const id = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="v-confirm"
      data-tone={danger ? 'danger' : 'accent'}
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-desc` : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onCancel?.();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onCancel?.();
      }}
    >
      <div className="v-confirm__panel">
        <span className="v-confirm__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5" />
            <path d="M12 16.5v.01" />
          </svg>
        </span>
        <h2 className="v-confirm__title" id={`${id}-title`}>
          {title}
        </h2>
        {description ? (
          <p className="v-confirm__desc" id={`${id}-desc`}>
            {description}
          </p>
        ) : null}
        <div className="v-confirm__actions">
          <button className="v-confirm__btn" type="button" onClick={() => onCancel?.()}>
            {cancelLabel}
          </button>
          <button className="v-confirm__btn v-confirm__btn--primary" type="button" onClick={() => onConfirm?.()}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
