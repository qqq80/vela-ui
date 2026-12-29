import { useState } from 'react';
import './banner.css';

export default function Banner({
  variant = 'info',
  label = '通知',
  dismissible = true,
  defaultOpen = true,
  onDismiss,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);

  function dismiss() {
    setOpen(false);
    onDismiss?.();
  }

  return (
    <div className="v-banner" role="region" aria-label={label} data-variant={variant} data-open={open} aria-hidden={!open}>
      <div className="v-banner__clip">
        <div className="v-banner__inner">
          <span className="v-banner__dot" aria-hidden="true" />
          <p className="v-banner__text">{children}</p>
          {dismissible ? (
            <button className="v-banner__close" type="button" aria-label="关闭通知" onClick={dismiss}>
              <svg viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 2l10 10M12 2L2 12" />
              </svg>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
