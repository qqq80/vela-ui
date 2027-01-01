import './loading-button.css';

export default function LoadingButton({
  children = '提交',
  onClick,
  variant = 'solid',
  loading = false,
  success = false,
  loadingText = '处理中…',
  successText = '已完成',
  disabled = false,
}) {
  const state = loading ? 'loading' : success ? 'success' : 'idle';
  const label = state === 'loading' ? loadingText : state === 'success' ? successText : children;

  return (
    <button
      type="button"
      className="v-loadbtn"
      data-variant={variant}
      data-state={state}
      disabled={disabled || loading}
      aria-busy={loading}
      onClick={(event) => onClick?.(event)}
    >
      <span className="v-loadbtn__spinner" aria-hidden="true" />
      <span className="v-loadbtn__icon" aria-hidden="true">
        <svg viewBox="0 0 16 16"><path d="M3 8.4l3.4 3.4L13.2 4.6" /></svg>
      </span>
      <span className="v-loadbtn__label" aria-live="polite">{label}</span>
    </button>
  );
}
